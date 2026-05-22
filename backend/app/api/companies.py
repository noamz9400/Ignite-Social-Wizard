from __future__ import annotations

import json
import re
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.models.models import Company, RawPost, StyleGuide, UsageLog
from app.schemas.schemas import AnalyzeRequest, AnalyzeResponse, PostCard, StyleGuideOut
from app.services import cache_service, llm_service
from app.services.linkedin_provider import provider

router = APIRouter(prefix="/api/companies", tags=["companies"])

_LINKEDIN_URL_RE = re.compile(r"linkedin\.com/company/[\w\-]+", re.IGNORECASE)


def _validate_url(url: str) -> str:
    url = url.strip().rstrip("/")
    if not _LINKEDIN_URL_RE.search(url):
        raise HTTPException(status_code=422, detail="Invalid LinkedIn company URL")
    if not url.startswith("http"):
        url = "https://" + url
    return url


@router.post("/analyze", response_model=AnalyzeResponse)
async def analyze_company(body: AnalyzeRequest, db: AsyncSession = Depends(get_db)):
    linkedin_url = _validate_url(body.linkedin_url)

    # Upsert company row
    result = await db.execute(select(Company).where(Company.linkedin_url == linkedin_url))
    company = result.scalar_one_or_none()
    if not company:
        company = Company(linkedin_url=linkedin_url)
        db.add(company)
        await db.flush()

    from_cache = await cache_service.is_fresh(db, company.id)
    posts_db: list[RawPost] = []

    if from_cache:
        res = await db.execute(select(RawPost).where(RawPost.company_id == company.id))
        posts_db = list(res.scalars().all())
    else:
        raw_posts = await provider.get_company_posts(linkedin_url)
        if not raw_posts:
            raise HTTPException(status_code=502, detail="No posts returned from LinkedIn provider")

        # Extract company name from first result if available
        posts_db = []
        for p in raw_posts:
            rp = RawPost(
                company_id=company.id,
                post_text=p["text"],
                post_url=p.get("url"),
                posted_at=p.get("posted_at"),
            )
            db.add(rp)
            posts_db.append(rp)

        company.last_scraped_at = datetime.now(timezone.utc)
        db.add(UsageLog(action_type="proxycurl", credits_or_tokens=1, cost=0.05))

    # Build/refresh style guide
    guide_result = await db.execute(
        select(StyleGuide)
        .where(StyleGuide.company_id == company.id)
        .order_by(StyleGuide.generated_at.desc())
    )
    style_guide_db = guide_result.scalar_one_or_none()

    if not style_guide_db or not from_cache:
        texts = [p.post_text for p in posts_db]
        guide_dict = await llm_service.analyze_style(texts)
        guide_json = json.dumps(guide_dict, ensure_ascii=False)
        style_guide_db = StyleGuide(
            company_id=company.id,
            guide_json=guide_json,
            llm_model="gpt-4o",
        )
        db.add(style_guide_db)

    await db.commit()
    await db.refresh(company)
    await db.refresh(style_guide_db)
    for p in posts_db:
        await db.refresh(p)

    return AnalyzeResponse(
        company_id=company.id,
        company_name=company.company_name,
        linkedin_url=company.linkedin_url,
        last_scraped_at=company.last_scraped_at,
        from_cache=from_cache,
        style_guide=StyleGuideOut.model_validate(style_guide_db),
        posts=[PostCard.model_validate(p) for p in posts_db],
    )


@router.get("/{company_id}/posts", response_model=list[PostCard])
async def get_company_posts(company_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(RawPost).where(RawPost.company_id == company_id))
    posts = result.scalars().all()
    return [PostCard.model_validate(p) for p in posts]
