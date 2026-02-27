from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session

from .database import get_db
from . import models
from .security import get_current_user


router = APIRouter(prefix="/profile", tags=["profile"])


class ProfileResponse(BaseModel):
  id: int
  email: str
  full_name: str | None
  total_resume_analyses: int
  total_quiz_attempts: int
  avg_quiz_score: float | None
  xp: int
  level: int
  streak: int
  badges: list[str]


@router.get("/me", response_model=ProfileResponse)
def get_profile(
  db: Session = Depends(get_db),
  current_user: models.User = Depends(get_current_user),
):
  resume_count = db.query(models.ResumeAnalysis).filter(models.ResumeAnalysis.user_id == current_user.id).count()
  attempts = db.query(models.QuizAttempt).filter(models.QuizAttempt.user_id == current_user.id).all()
  total_quiz_attempts = len(attempts)
  avg_quiz_score = None
  if attempts:
    total_scored = sum(a.score for a in attempts)
    total_possible = sum(a.total for a in attempts)
    avg_quiz_score = (total_scored / total_possible) * 100 if total_possible else 0.0

  g = db.query(models.Gamification).filter(models.Gamification.user_id == current_user.id).first()
  xp = g.xp if g else 0
  level = g.level if g else 1
  streak = g.streak if g else 0
  badges = g.badges.split(",") if g and g.badges else []

  return ProfileResponse(
    id=current_user.id,
    email=current_user.email,
    full_name=current_user.full_name,
    total_resume_analyses=resume_count,
    total_quiz_attempts=total_quiz_attempts,
    avg_quiz_score=avg_quiz_score,
    xp=xp,
    level=level,
    streak=streak,
    badges=badges,
  )

