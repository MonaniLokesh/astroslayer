# AstroSlayer

Personal astrologer consultation website — monorepo with `frontend/` (Next.js) and `backend/` (FastAPI).

See `PRD.md` and `TRD.md` for product and technical requirements. Current milestone: **M0 + public marketing UI** (seed catalog API, no auth/booking/payments yet).

## Run locally

### Backend (port 8000)

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

- Health: http://localhost:8000/health  
- Docs: http://localhost:8000/docs  
- Catalog: http://localhost:8000/api/v1/services  

Copy `backend/.env.example` to `backend/.env` if you need to change `FRONTEND_ORIGIN`.

### Frontend (port 3000)

```bash
cd frontend
cp .env.example .env.local   # optional; defaults match local backend
npm install
npm run dev
```

Open http://localhost:3000

If the API is down, public pages still render using a local seed catalog.

## Stack

| App | Stack |
|---|---|
| `frontend/` | Next.js 15, TypeScript, Tailwind |
| `backend/` | Python 3.12, FastAPI, Pydantic v2 |
