# AI Career Intelligence Platform

Local-first career intelligence stack: React + Vite dashboard, Express API, **PostgreSQL** (Docker) with **Prisma**, JWT auth (bcrypt), resume parsing, skill matching, optional Gemini/OpenAI features, career lab modules, streaming coach, and PDF export.

## Folder structure

```text
Resume_Analyzer/
├── client/                 # React + Vite + Tailwind
├── server/                 # Express + Prisma
│   ├── prisma/
│   ├── lib/prisma.js
│   ├── ai_engines/
│   └── server.js
├── docker-compose.yml      # PostgreSQL 16
├── .env.example
└── package.json
```

## Quick start

1. **Copy environment**

   ```bash
   cp .env.example .env
   ```

   Set `DATABASE_URL` to match Docker credentials (defaults in `.env.example` match `docker-compose.yml`).

2. **Start PostgreSQL**

   ```bash
   npm run docker:db
   ```

3. **Install dependencies**

   ```bash
   npm run install:all
   ```

4. **Apply database schema**

   ```bash
   cd server
   npx prisma generate
   npx prisma migrate deploy
   ```

   For a fresh dev database you can instead use `npx prisma db push`.

5. **Run API + client**

   ```bash
   cd ..
   npm run dev
   ```

   - App: `http://localhost:5173` (Vite proxies `/api` and `/uploads` to port 5000)
   - API: `http://localhost:5000`

## Environment

See `.env.example` for `DATABASE_URL`, `JWT_SECRET`, `OPENAI_API_KEY`, `GEMINI_API_KEY`, and `CLIENT_URL`.

Optional client env `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

## API highlights

- `POST /api/auth/signup` · `POST /api/auth/login`
- `GET /api/user/profile`
- `POST /api/resume/upload` · `GET /api/resume/history` · `GET /api/resume/:id`
- `GET /api/intelligence/:resumeId/overview`
- `GET /api/intelligence/:resumeId/chat/history`
- `POST /api/intelligence/:resumeId/coach` · `POST /api/intelligence/:resumeId/coach/stream` (SSE)
- Interview, ATS, DNA, career map, rewrite, and skill-evolution routes under `/api/intelligence/...`

## Production notes

- Use a strong `JWT_SECRET` and managed PostgreSQL in production.
- Prefer object storage (S3, etc.) for uploads instead of local disk when horizontally scaled.
- Keep AI keys server-side only.
