from typing import Any

from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session

from .config import settings
from .database import get_db
from . import models
from .security import get_current_user


router = APIRouter(prefix="/resume", tags=["resume"])


class ResumeAnalysisRequest(BaseModel):
    resume_text: str
    target_role: str | None = None


class SkillGap(BaseModel):
    skill: str
    level: str
    priority: int


class ResumeAnalysisResponse(BaseModel):
    summary: str
    strengths: list[str]
    weaknesses: list[str]
    missing_skills: list[SkillGap]
    recommendations: list[str]


# previous implementation used the OpenAI API; we're no longer relying
# on an external service.  Instead a simple heuristic analyser produces a
# summary, extracts obvious strengths/weaknesses and suggests missing skills.
# This keeps the feature working even if the API key is invalid or quota is
# exhausted.

def _local_resume_analysis(resume_text: str, target_role: str | None) -> dict:
    text = resume_text.strip()
    # summary: first sentence or first 200 characters
    summary = text.split(".")[0][:200] if text else ""

    # naive lists of skills to look for
    KNOWN_SKILLS = [
        "python",
        "javascript",
        "java",
        "c++",
        "docker",
        "kubernetes",
        "sql",
        "react",
        "node",
        "aws",
        "git",
        "linux",
    ]
    lower = text.lower()
    present_skills = [s for s in KNOWN_SKILLS if s in lower]
    missing_skills = [
        {"skill": s, "level": "beginner", "priority": 3}
        for s in KNOWN_SKILLS
        if s not in present_skills
    ]

    strengths = []
    weaknesses = []
    if "experienced" in lower or "expert" in lower:
        strengths.append("Demonstrates experience or expertise")
    if "team" in lower:
        strengths.append("Team player")
    if "lead" in lower:
        strengths.append("Leadership experience")

    if "no experience" in lower or "beginner" in lower:
        weaknesses.append("Limited professional experience")
    if "looking" in lower and "job" in lower:
        weaknesses.append("Currently job hunting")

    recommendations = []
    if missing_skills:
        recs = [f"Consider gaining familiarity with {s['skill']}" for s in missing_skills[:5]]
        recommendations.extend(recs)
    if not strengths:
        recommendations.append("Highlight any strong projects or technologies")

    return {
        "summary": summary,
        "strengths": strengths,
        "weaknesses": weaknesses,
        "missing_skills": missing_skills[:8],
        "recommendations": recommendations,
    }


@router.post("/analyze", response_model=ResumeAnalysisResponse)
async def analyze_resume(
    payload: ResumeAnalysisRequest,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    """Perform a very basic, offline analysis of the resume text.

    This implementation does not rely on any external API and therefore will
    never fail due to an invalid key, quota exhaustion, or network issues.  It
    is intentionally simple: extract the first sentence as a summary, look for
    a handful of known skills, and provide generic strengths/weaknesses and
    recommendations.  In a real application you'd replace this with a more
    sophisticated algorithm or re-enable the OpenAI call when billing is
    enabled.
    """

    data = _local_resume_analysis(payload.resume_text, payload.target_role)

    # Persist snapshot to local DB
    analysis_row = models.ResumeAnalysis(
        user_id=current_user.id,
        resume_text=payload.resume_text,
        target_role=payload.target_role,
        summary=data["summary"],
        strengths="||".join(data["strengths"]),
        weaknesses="||".join(data["weaknesses"]),
        missing_skills="||".join([s["skill"] for s in data["missing_skills"]]),
        recommendations="||".join(data["recommendations"]),
    )
    db.add(analysis_row)
    db.commit()

    return ResumeAnalysisResponse(
        summary=data.get("summary", ""),
        strengths=data.get("strengths", []),
        weaknesses=data.get("weaknesses", []),
        missing_skills=[SkillGap(**s) for s in data.get("missing_skills", [])],
        recommendations=data.get("recommendations", []),
    )

