from __future__ import annotations

from datetime import datetime
from typing import Optional

from pydantic import BaseModel


class AnalyzeRequest(BaseModel):
    linkedin_url: str


class PostCard(BaseModel):
    id: int
    post_text: str
    post_url: Optional[str]
    posted_at: Optional[datetime]
    fetched_at: datetime

    model_config = {"from_attributes": True}


class StyleGuideOut(BaseModel):
    id: int
    guide_json: str
    generated_at: datetime
    llm_model: str

    model_config = {"from_attributes": True}


class AnalyzeResponse(BaseModel):
    company_id: int
    company_name: Optional[str]
    linkedin_url: str
    last_scraped_at: Optional[datetime]
    from_cache: bool
    style_guide: StyleGuideOut
    posts: list[PostCard]


class GenerateRequest(BaseModel):
    company_id: int
    user_input: str


class GenerateResponse(BaseModel):
    id: int
    output_text: str
    tokens_used: int
    cost_estimate: float
    created_at: datetime

    model_config = {"from_attributes": True}


class UsageStats(BaseModel):
    total_proxycurl_calls: int
    total_proxycurl_cost: float
    total_llm_tokens: int
    total_llm_cost: float
    total_cost: float
    entries: list[dict]
