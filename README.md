# VidyaGuide

VidyaGuide is a full‑stack AI career mentorship platform built with **FastAPI**, **React + Vite**, and **Supabase**.  
It provides AI‑powered resume analysis, mock interviews, curated learning resources, and gamified progression.

## Tech stack

- **Backend**: FastAPI, Supabase (database + auth), OpenAI, YouTube Data API, News API, Pexels API
- **Frontend**: React + TypeScript + Vite, Supabase JS, React Router

## Environment variables

Create a `.env` file in `backend`:

```env
OPENAI_API_KEY=sk-...
SUPABASE_URL=YOUR_SUPABASE_URL
SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY

YOUTUBE_API_KEY=YOUR_YOUTUBE_API_KEY
PEXELS_API_KEY=YOUR_PEXELS_API_KEY
NEWS_API_KEY=YOUR_NEWS_API_KEY
FRONTEND_ORIGIN=http://localhost:5173
```

Create a `.env` file in `frontend`:

```env
VITE_SUPABASE_URL=YOUR_SUPABASE_URL
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
VITE_API_BASE_URL=http://localhost:8000
```

## Backend: run locally

```bash
cd backend
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Make sure you created the following tables in Supabase (with at least these JSON‑friendly columns):

- `resume_analyses`: `id`, `user_id`, `resume_text`, `target_role`, `analysis` (jsonb)
- `interviews`: `id`, `user_id`, `role`, `mode`, `transcript` (jsonb)
- `gamification`: `id`, `user_id`, `xp` (int), `streak` (int), `level` (int), `badges` (jsonb)

## Frontend: run locally

```bash
cd frontend
npm install
npm run dev
```

Then open `http://localhost:5173` in your browser. Sign up / log in with Supabase auth, then:

- use **Resume** to analyze resumes via OpenAI
- use **Interview** to start AI‑driven mock interviews
- use **Learning** to fetch YouTube / article / visual resources
- use **Progress** to update XP, streak, and badges

