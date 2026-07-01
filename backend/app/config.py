from functools import lru_cache
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings, overridable via environment variables or a .env file.

    Keeping DATABASE_URL as an env var lets us point at PostgreSQL later without
    any code changes (e.g. postgresql+psycopg2://user:pass@host/db).
    """

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    # Default to a local SQLite file for dev; override with DATABASE_URL in prod.
    DATABASE_URL: str = "sqlite:///./dishup.db"

    # Where uploaded recipe photos are stored on disk.
    MEDIA_ROOT: str = "./media"

    # Public base URL of the backend, used to build absolute photo URLs.
    BASE_URL: str = "http://localhost:8000"

    # Comma-separated list of allowed CORS origins. "*" allows all (dev only).
    CORS_ORIGINS: str = "*"

    @property
    def cors_origins_list(self) -> list[str]:
        raw = self.CORS_ORIGINS.strip()
        if raw == "*":
            return ["*"]
        return [o.strip() for o in raw.split(",") if o.strip()]

    @property
    def media_root_path(self) -> Path:
        return Path(self.MEDIA_ROOT).resolve()


@lru_cache
def get_settings() -> Settings:
    return Settings()
