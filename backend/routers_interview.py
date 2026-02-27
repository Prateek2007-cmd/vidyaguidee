from typing import Any

import httpx
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from .config import settings
from .database import get_db
from . import models
from .security import get_current_user


router = APIRouter(prefix="/interview", tags=["interview"])


class StartInterviewRequest(BaseModel):
    role: str
    mode: str = "technical"  # or "hr"


class InterviewTurn(BaseModel):
    question: str
    answer: str
    feedback: str
    score: int


class InterviewResponse(BaseModel):
    next_question: str
    feedback: str
    overall_score: int
    history: list[InterviewTurn]


async def _call_openai_chat(system_prompt: str, messages: list[dict[str, Any]]) -> str:
    if not settings.OPENAI_API_KEY:
        raise HTTPException(status_code=500, detail="OPENAI_API_KEY not configured.")

    headers = {
        "Authorization": f"Bearer {settings.OPENAI_API_KEY}",
        "Content-Type": "application/json",
    }
    payload: dict[str, Any] = {
        "model": "gpt-4.1-mini",
        "messages": [{"role": "system", "content": system_prompt}] + messages,
        "temperature": 0.5,
    }

    async with httpx.AsyncClient(timeout=60) as client:
        resp = await client.post("https://api.openai.com/v1/chat/completions", json=payload, headers=headers)
    if resp.status_code != 200:
        raise HTTPException(status_code=500, detail="OpenAI interview call failed.")

    data = resp.json()
    return data["choices"][0]["message"]["content"]


@router.post("/start", response_model=InterviewResponse)
async def start_interview(
    payload: StartInterviewRequest,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    system_prompt = (
        "You are a structured mock interview simulator. "
        "Ask one question at a time. After each user answer you will receive the transcript. "
        "Respond in JSON with keys: next_question, feedback, overall_score, history (array of turns)."
    )
    user_msg = f"Start a {payload.mode} interview for the role: {payload.role}."

    content = await _call_openai_chat(system_prompt, [{"role": "user", "content": user_msg}])

    import json

    try:
        data = json.loads(content)
    except json.JSONDecodeError:
        raise HTTPException(status_code=500, detail="Failed to parse AI interview response.")

    interview_row = models.Interview(
        user_id=current_user.id,
        role=payload.role,
        mode=payload.mode,
        transcript=content,
    )
    db.add(interview_row)
    db.commit()

    return InterviewResponse(
        next_question=data.get("next_question", ""),
        feedback=data.get("feedback", ""),
        overall_score=data.get("overall_score", 0),
        history=[InterviewTurn(**t) for t in data.get("history", [])],
    )

