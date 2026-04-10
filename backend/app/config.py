"""
app/config.py — centralised settings loaded from .env
"""

from pydantic_settings import BaseSettings, SettingsConfigDict
from pathlib import Path


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    GOOGLE_API_KEY: str = ""
    OPENAI_API_KEY: str = ""
    DEFAULT_LLM_MODEL: str = "llama-3.1-8b-instant"

    FRONTEND_ORIGIN: str = "http://localhost:5173"
    REPOS_CACHE_DIR: str = "./repos_cache"
    MAX_COMMITS: int = 500
    ANALYSIS_TIMEOUT_SECONDS: int = 120

    GITHUB_TOKEN: str = ""
    SLACK_WEBHOOK_URL: str = ""

    @property
    def repos_cache_path(self) -> Path:
        p = Path(self.REPOS_CACHE_DIR)
        p.mkdir(parents=True, exist_ok=True)
        return p


settings = Settings()
