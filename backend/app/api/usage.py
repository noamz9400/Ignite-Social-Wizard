from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.models.models import UsageLog
from app.schemas.schemas import UsageStats

router = APIRouter(prefix="/api/usage", tags=["usage"])


@router.get("/stats", response_model=UsageStats)
async def get_stats(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(UsageLog).order_by(UsageLog.timestamp.desc()).limit(200))
    logs = result.scalars().all()

    proxycurl = [l for l in logs if l.action_type == "proxycurl"]
    llm = [l for l in logs if l.action_type == "llm"]

    return UsageStats(
        total_proxycurl_calls=len(proxycurl),
        total_proxycurl_cost=round(sum(l.cost for l in proxycurl), 4),
        total_llm_tokens=sum(l.credits_or_tokens for l in llm),
        total_llm_cost=round(sum(l.cost for l in llm), 6),
        total_cost=round(sum(l.cost for l in logs), 6),
        entries=[
            {
                "id": l.id,
                "action_type": l.action_type,
                "credits_or_tokens": l.credits_or_tokens,
                "cost": l.cost,
                "timestamp": l.timestamp.isoformat(),
            }
            for l in logs
        ],
    )
