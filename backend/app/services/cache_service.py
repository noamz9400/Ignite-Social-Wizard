from datetime import datetime, timedelta, timezone

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.models.models import Company


async def is_fresh(db: AsyncSession, company_id: int) -> bool:
    result = await db.execute(select(Company).where(Company.id == company_id))
    company = result.scalar_one_or_none()
    if not company or not company.last_scraped_at:
        return False
    cutoff = datetime.now(timezone.utc) - timedelta(days=settings.CACHE_WINDOW_DAYS)
    scraped = company.last_scraped_at
    if scraped.tzinfo is None:
        scraped = scraped.replace(tzinfo=timezone.utc)
    return scraped > cutoff
