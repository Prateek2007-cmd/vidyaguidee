from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session

from .database import get_db
from . import models
from .security import get_current_user


router = APIRouter(prefix="/gamification", tags=["gamification"])


class UpdateProgressRequest(BaseModel):
    xp_delta: int = 0
    streak_delta: int = 0
    completed_quest: str | None = None


class GamificationState(BaseModel):
    xp: int
    level: int
    streak: int
    badges: list[str]


def _level_from_xp(xp: int) -> int:
    # Simple progression: level up every 500 XP
    return max(1, xp // 500 + 1)


@router.post("/update", response_model=GamificationState)
def update_progress(
    payload: UpdateProgressRequest,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    row = db.query(models.Gamification).filter(models.Gamification.user_id == current_user.id).first()
    if row:
        xp = row.xp + payload.xp_delta
        streak = row.streak + payload.streak_delta
        badges = row.badges.split(",") if row.badges else []
    else:
        xp = payload.xp_delta
        streak = payload.streak_delta
        badges: list[str] = []

    level = _level_from_xp(xp)

    if payload.completed_quest:
        quest_badge = f"Quest: {payload.completed_quest}"
        if quest_badge not in badges:
            badges.append(quest_badge)

    badges_str = ",".join(badges)

    if row:
        row.xp = xp
        row.streak = streak
        row.level = level
        row.badges = badges_str
    else:
        row = models.Gamification(
            user_id=current_user.id,
            xp=xp,
            streak=streak,
            level=level,
            badges=badges_str,
        )
        db.add(row)

    db.commit()

    return GamificationState(xp=xp, level=level, streak=streak, badges=badges)

