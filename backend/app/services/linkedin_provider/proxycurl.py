import httpx
from tenacity import retry, stop_after_attempt, wait_exponential

from app.core.config import settings
from app.services.linkedin_provider.base import LinkedInProvider

_BASE_URL = "https://nubela.co/proxycurl/api/v2"


class ProxycurlProvider(LinkedInProvider):
    def __init__(self):
        self._headers = {"Authorization": f"Bearer {settings.PROXYCURL_API_KEY}"}

    @retry(wait=wait_exponential(multiplier=1, min=2, max=10), stop=stop_after_attempt(3))
    async def get_company_posts(self, linkedin_url: str) -> list[dict]:
        async with httpx.AsyncClient(timeout=15) as client:
            resp = await client.get(
                f"{_BASE_URL}/linkedin/company/posts",
                headers=self._headers,
                params={"linkedin_company_profile_url": linkedin_url, "post_count": 15},
            )
            resp.raise_for_status()
            data = resp.json()

        posts = []
        for item in data.get("posts", []):
            text = item.get("text") or item.get("description") or ""
            if text.strip():
                posts.append(
                    {
                        "text": text,
                        "url": item.get("post_url"),
                        "posted_at": item.get("time"),
                    }
                )
        return posts
