from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .config import settings
from .routers_auth import router as auth_router
from .routers_resume import router as resume_router
from .routers_interview import router as interview_router
from .routers_learning import router as learning_router
from .routers_gamification import router as gamification_router
from .routers_quiz import router as quiz_router
from .routers_profile import router as profile_router
from .database import engine
from .models import Base


Base.metadata.create_all(bind=engine)

app = FastAPI(title="VidyaGuide API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_ORIGIN],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health():
    return {"status": "ok"}


app.include_router(auth_router)
app.include_router(resume_router)
app.include_router(interview_router)
app.include_router(learning_router)
app.include_router(gamification_router)
app.include_router(quiz_router)
app.include_router(profile_router)

