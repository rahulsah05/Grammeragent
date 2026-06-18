# AI Communication Assistant

A full-stack AI communication assistant for grammar correction, message rewriting, and professional email drafting.

## Project Layout

- `frontend/` Next.js + React + TypeScript + Tailwind CSS
- `backend/` FastAPI + SQLAlchemy + SQLite, ready for PostgreSQL migration later
- `docs/` implementation notes and sample data

## Features

- Grammar correction with side-by-side comparison
- Tone rewriting for formal, professional, casual, friendly, and concise styles
- Email drafting with subject + body output
- Contact preferences that influence generated email tone
- Searchable request history
- Local email/password authentication
- Light and dark mode UI with copy-to-clipboard actions

## Prerequisites

- Python 3.11+
- Node.js 20+
- An OpenAI API key

## Environment Setup

Create environment files from the examples:

- `backend/.env.example`
- `frontend/.env.example`

## Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
alembic upgrade head
uvicorn app.main:app --reload
```

## Frontend

```bash
cd frontend
npm install
npm run dev
```

## Database Migration Setup

The backend includes Alembic migration files under `backend/alembic/`. Use:

```bash
cd backend
alembic upgrade head
alembic revision --autogenerate -m "describe change"
```

## Sample Data

Seed demo records after configuring environment variables:

```bash
cd backend
python -m app.scripts.seed
```

## API Overview

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/ai/health`
- `POST /api/ai/grammar`
- `POST /api/ai/rewrite`
- `POST /api/ai/email`
- `GET /api/contacts`
- `GET /api/history`

## Notes

- The OpenAI model is configurable through environment variables.
- SQLite is the default database for local development.
- The code is organized so PostgreSQL can be enabled later by changing `DATABASE_URL`.