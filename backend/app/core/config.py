from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8")

    DATABASE_URL: str
    PROXYCURL_API_KEY: str
    OPENAI_API_KEY: str
    CACHE_WINDOW_DAYS: int = 7


settings = Settings()
