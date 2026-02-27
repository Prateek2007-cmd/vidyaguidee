from typing import Any

import httpx
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from .config import settings


router = APIRouter(prefix="/learning", tags=["learning"])


class LearningRequest(BaseModel):
    skills: list[str]
    target_role: str | None = None


class LearningResource(BaseModel):
    title: str
    url: str
    platform: str
    thumbnail: str | None = None


class LearningResponse(BaseModel):
    youtube: list[LearningResource]
    articles: list[LearningResource]
    visuals: list[LearningResource]


async def _get_youtube_resources(skills: list[str]) -> list[LearningResource]:
    if not settings.YOUTUBE_API_KEY:
        return []

    query = " ".join(skills[:5]) + " tutorial"
    params = {
        "part": "snippet",
        "q": query,
        "type": "video",
        "maxResults": 6,
        "key": settings.YOUTUBE_API_KEY,
    }
    async with httpx.AsyncClient(timeout=30) as client:
        resp = await client.get("https://www.googleapis.com/youtube/v3/search", params=params)
    if resp.status_code != 200:
        return []
    data = resp.json()
    resources: list[LearningResource] = []
    for item in data.get("items", []):
        vid = item["id"]["videoId"]
        snippet = item["snippet"]
        resources.append(
            LearningResource(
                title=snippet["title"],
                url=f"https://www.youtube.com/watch?v={vid}",
                platform="YouTube",
                thumbnail=snippet["thumbnails"]["high"]["url"],
            )
        )
    return resources


async def _get_news_resources(skills: list[str]) -> list[LearningResource]:
    if not settings.NEWS_API_KEY:
        return []
    query = " OR ".join(skills[:5]) or "career skills"
    params = {"q": query, "pageSize": 6, "apiKey": settings.NEWS_API_KEY}
    async with httpx.AsyncClient(timeout=30) as client:
        resp = await client.get("https://newsapi.org/v2/everything", params=params)
    if resp.status_code != 200:
        return []
    data = resp.json()
    resources: list[LearningResource] = []
    for a in data.get("articles", []):
        resources.append(
            LearningResource(
                title=a["title"],
                url=a["url"],
                platform=a.get("source", {}).get("name", "News"),
                thumbnail=a.get("urlToImage"),
            )
        )
    return resources


async def _get_pexels_visuals(skills: list[str]) -> list[LearningResource]:
    if not settings.PEXELS_API_KEY:
        return []
    query = skills[0] if skills else "career"
    headers = {"Authorization": settings.PEXELS_API_KEY}
    params = {"query": query, "per_page": 6}
    async with httpx.AsyncClient(timeout=30) as client:
        resp = await client.get("https://api.pexels.com/v1/search", headers=headers, params=params)
    if resp.status_code != 200:
        return []
    data = resp.json()
    visuals: list[LearningResource] = []
    for p in data.get("photos", []):
        visuals.append(
            LearningResource(
                title=p.get("alt") or query,
                url=p["url"],
                platform="Pexels",
                thumbnail=p.get("src", {}).get("medium"),
            )
        )
    return visuals


@router.post("/resources", response_model=LearningResponse)
async def get_learning_resources(payload: LearningRequest):
    youtube = await _get_youtube_resources(payload.skills)
    articles = await _get_news_resources(payload.skills)
    visuals = await _get_pexels_visuals(payload.skills)
    return LearningResponse(youtube=youtube, articles=articles, visuals=visuals)

