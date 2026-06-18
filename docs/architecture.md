# Architecture Overview

## Frontend

- Next.js App Router
- React + TypeScript
- Tailwind CSS with custom CSS variables for light and dark mode
- Local auth state stored in browser storage

## Backend

- FastAPI with modular routers
- SQLAlchemy ORM for SQLite or PostgreSQL
- Alembic migrations for schema management
- Service layer for AI, auth, contacts, and history

## AI Flow

- Client sends a prompt request to the backend
- Backend injects reusable prompt templates and contact preferences
- Backend persists input and output in history
- Frontend displays side-by-side results and copy actions
