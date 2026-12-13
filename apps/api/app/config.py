from functools import lru_cache

from pydantic import AliasChoices, Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    env: str = "development"
    api_title: str = "SunuMCP API"
    api_version: str = "0.1.0"
    database_url: str = "postgresql+asyncpg://sunumcp:sunumcp@127.0.0.1:15432/sunumcp"
    redis_url: str = "redis://127.0.0.1:16379/0"
    rate_limit_anon_per_day: int = 100
    rate_limit_auth_per_day: int = 1000
    cors_origins: list[str] = ["http://localhost:3000"]
    worker_token: str = Field(
        default="dev-worker",
        validation_alias=AliasChoices("SUNUMCP_WORKER_TOKEN", "WORKER_TOKEN"),
    )


@lru_cache
def get_settings() -> Settings:
    return Settings()
