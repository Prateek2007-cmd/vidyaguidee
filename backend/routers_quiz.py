from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session

from .database import get_db
from . import models
from .security import get_current_user


router = APIRouter(prefix="/quiz", tags=["quiz"])


class QuizQuestion(BaseModel):
  id: int
  question: str
  options: list[str]
  correct_index: int


QUIZ_BANK: dict[str, list[QuizQuestion]] = {
  "python": [
    QuizQuestion(
      id=1,
      question="What is the time complexity of searching for an element in a Python list?",
      options=["O(1)", "O(log n)", "O(n)", "O(n log n)"],
      correct_index=2,
    ),
    QuizQuestion(
      id=2,
      question="Which keyword is used to define a function in Python?",
      options=["def", "func", "lambda", "fn"],
      correct_index=0,
    ),
  ],
  "web": [
    QuizQuestion(
      id=3,
      question="Which HTTP method is typically used to create a new resource?",
      options=["GET", "POST", "PUT", "DELETE"],
      correct_index=1,
    ),
    QuizQuestion(
      id=4,
      question="What does CSS stand for?",
      options=[
        "Computer Style Sheets",
        "Cascading Style Sheets",
        "Creative Style System",
        "Colorful Style Syntax",
      ],
      correct_index=1,
    ),
  ],
}


class GetQuizResponse(BaseModel):
  topic: str
  questions: list[QuizQuestion]


@router.get("/questions", response_model=GetQuizResponse)
def get_questions(topic: str = "python"):
  questions = QUIZ_BANK.get(topic, [])
  return GetQuizResponse(topic=topic, questions=questions)


class QuizAnswer(BaseModel):
  question_id: int
  selected_index: int


class QuizSubmitRequest(BaseModel):
  topic: str
  answers: list[QuizAnswer]


class QuizSubmitResponse(BaseModel):
  topic: str
  score: int
  total: int


@router.post("/submit", response_model=QuizSubmitResponse)
def submit_quiz(
  payload: QuizSubmitRequest,
  db: Session = Depends(get_db),
  current_user: models.User = Depends(get_current_user),
):
  questions = {q.id: q for q in QUIZ_BANK.get(payload.topic, [])}

  score = 0
  for ans in payload.answers:
    q = questions.get(ans.question_id)
    if q and q.correct_index == ans.selected_index:
      score += 1

  total = len(questions)

  attempt = models.QuizAttempt(
    user_id=current_user.id,
    topic=payload.topic,
    score=score,
    total=total,
  )
  db.add(attempt)
  db.commit()

  return QuizSubmitResponse(topic=payload.topic, score=score, total=total)

