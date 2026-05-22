import json

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.models.models import GeneratedPost, StyleGuide, UsageLog
from app.schemas.schemas import GenerateRequest, GenerateResponse
from app.services import llm_service

router = APIRouter(prefix="/api/posts", tags=["posts"])


@router.post("/generate", response_model=GenerateResponse)
async def generate_post(body: GenerateRequest, db: AsyncSession = Depends(get_db)):
    if not body.user_input.strip():
        raise HTTPException(status_code=422, detail="user_input cannot be empty")

    result = await db.execute(
        select(StyleGuide)
        .where(StyleGuide.company_id == body.company_id)
        .order_by(StyleGuide.generated_at.desc())
    )
    style_guide_db = result.scalar_one_or_none()
    if not style_guide_db:
        raise HTTPException(status_code=404, detail="No style guide found — analyze the company first")

    guide_dict = json.loads(style_guide_db.guide_json)
    output_text, tokens_used, cost = await llm_service.generate_post(guide_dict, body.user_input)

    generated = GeneratedPost(
        company_id=body.company_id,
        user_input=body.user_input,
        output_text=output_text,
        tokens_used=tokens_used,
        cost_estimate=cost,
    )
    db.add(generated)
    db.add(UsageLog(action_type="llm", credits_or_tokens=tokens_used, cost=cost))
    await db.commit()
    await db.refresh(generated)
    return GenerateResponse.model_validate(generated)


@router.get("/{company_id}", response_model=list[GenerateResponse])
async def list_generated_posts(company_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(GeneratedPost)
        .where(GeneratedPost.company_id == company_id)
        .order_by(GeneratedPost.created_at.desc())
    )
    return [GenerateResponse.model_validate(p) for p in result.scalars().all()]
