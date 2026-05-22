from abc import ABC, abstractmethod


class LinkedInProvider(ABC):
    @abstractmethod
    async def get_company_posts(self, linkedin_url: str) -> list[dict]:
        """
        Fetch recent posts for a LinkedIn company page.
        Returns a list of dicts with keys: text, url, posted_at
        """
