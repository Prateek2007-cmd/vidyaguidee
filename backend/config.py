import os
from dotenv import load_dotenv


load_dotenv()


class Settings:
    OPENAI_API_KEY: str | None = os.getenv("OPENAI_API_KEY")

    YOUTUBE_API_KEY: str | None = os.getenv("YOUTUBE_API_KEY")
    GOOGLE_API_KEY: str | None = os.getenv("GOOGLE_API_KEY")
    PEXELS_API_KEY: str | None = os.getenv("PEXELS_API_KEY")
    NEWS_API_KEY: str | None = os.getenv("NEWS_API_KEY")
    EXCHANGE_RATE_API_KEY: str | None = os.getenv("EXCHANGE_RATE_API_KEY")

    FRONTEND_ORIGIN: str = os.getenv("FRONTEND_ORIGIN", "http://localhost:5173")

    SECRET_KEY: str = os.getenv("SECRET_KEY", "change-me-in-production")
    ACCESS_TOKEN_EXPIRE_MINUTES: int = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "60"))


settings = Settings()

