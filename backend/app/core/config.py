from typing import Optional
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    DATABASE_URL: str
    JWT_SECRET: str
    JWT_ALGORITHM: str = "HS256"
    JWT_EXPIRE_MINUTES: int = 1440
    GEMINI_API_KEY: str
    GROQ_API_KEY: str
    ENVIRONMENT: str = "development"

    # Production Optimization Configs
    REDIS_URL: Optional[str] = None
    MAX_CONCURRENT_LLM_REQUESTS: int = 5
    MAX_FILE_SIZE_MB: int = 10
    PROMPT_VERSION: str = "2.0.0"
    LLM_RATE_LIMIT: str = "10/minute"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )

settings = Settings()
