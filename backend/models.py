from datetime import datetime
from typing import List

from sqlalchemy import Boolean, Column, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship, Mapped

from .database import Base


class User(Base):
  __tablename__ = "users"

  id: Mapped[int] = Column(Integer, primary_key=True, index=True)
  email: Mapped[str] = Column(String, unique=True, index=True, nullable=False)
  hashed_password: Mapped[str] = Column(String, nullable=False)
  full_name: Mapped[str | None] = Column(String, nullable=True)
  created_at: Mapped[datetime] = Column(DateTime, default=datetime.utcnow)


class ResumeAnalysis(Base):
  __tablename__ = "resume_analyses"

  id: Mapped[int] = Column(Integer, primary_key=True, index=True)
  user_id: Mapped[int] = Column(Integer, ForeignKey("users.id"), nullable=False)
  resume_text: Mapped[str] = Column(Text, nullable=False)
  target_role: Mapped[str | None] = Column(String, nullable=True)
  summary: Mapped[str] = Column(Text, nullable=False)
  strengths: Mapped[str] = Column(Text, nullable=False)
  weaknesses: Mapped[str] = Column(Text, nullable=False)
  missing_skills: Mapped[str] = Column(Text, nullable=False)
  recommendations: Mapped[str] = Column(Text, nullable=False)
  created_at: Mapped[datetime] = Column(DateTime, default=datetime.utcnow)


class Interview(Base):
  __tablename__ = "interviews"

  id: Mapped[int] = Column(Integer, primary_key=True, index=True)
  user_id: Mapped[int] = Column(Integer, ForeignKey("users.id"), nullable=False)
  role: Mapped[str] = Column(String, nullable=False)
  mode: Mapped[str] = Column(String, nullable=False)
  transcript: Mapped[str] = Column(Text, nullable=False)
  created_at: Mapped[datetime] = Column(DateTime, default=datetime.utcnow)


class Gamification(Base):
  __tablename__ = "gamification"

  id: Mapped[int] = Column(Integer, primary_key=True, index=True)
  user_id: Mapped[int] = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False)
  xp: Mapped[int] = Column(Integer, default=0)
  level: Mapped[int] = Column(Integer, default=1)
  streak: Mapped[int] = Column(Integer, default=0)
  badges: Mapped[str] = Column(Text, default="")  # comma-separated badges


class QuizAttempt(Base):
  __tablename__ = "quiz_attempts"

  id: Mapped[int] = Column(Integer, primary_key=True, index=True)
  user_id: Mapped[int] = Column(Integer, ForeignKey("users.id"), nullable=False)
  topic: Mapped[str] = Column(String, nullable=False)
  score: Mapped[int] = Column(Integer, nullable=False)
  total: Mapped[int] = Column(Integer, nullable=False)
  created_at: Mapped[datetime] = Column(DateTime, default=datetime.utcnow)

