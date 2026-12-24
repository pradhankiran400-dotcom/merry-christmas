from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    app_name: str = "MadeForYou API"
    database_url: str = "sqlite:///./madeforyou.db"
    allowed_origins: str = "http://localhost:3000,http://127.0.0.1:3000"
    secret_key: str = "change-me-in-production-madeforyou-secret"
    rate_limit_requests: int = 60
    rate_limit_window_seconds: int = 60

    class Config:
        env_file = ".env"
        extra = "ignore"

    @property
    def normalized_database_url(self) -> str:
        url = self.database_url.strip()
        if url.startswith("postgres://"):
            return url.replace("postgres://", "postgresql://", 1)
        return url

    @property
    def origins_list(self) -> List[str]:
        return [o.strip() for o in self.allowed_origins.split(",") if o.strip()]


settings = Settings()
