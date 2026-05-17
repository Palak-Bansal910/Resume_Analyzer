# AI Career Intelligence Platform

Local-first career intelligence stack: React + Vite dashboard, Express API, **MongoDB** (Docker) with **Mongoose**, JWT auth (bcrypt), resume parsing, skill matching, Gemini-powered career intelligence, career lab modules, streaming coach, and PDF export.

## Folder structure

```text
Resume_Analyzer/
├── client/                 # React + Vite + Tailwind
├── server/                 # Express + Mongoose
│   ├── lib/mongo.js
│   ├── ai_engines/
│   └── server.js
├── docker-compose.yml      # MongoDB 7
├── .env.example
└── package.json
```

## Quick start

1. **Copy environment**

   ```bash
   cp .env.example .env
   ```

   Set `MONGODB_URI` to match Docker credentials. For local host development, use `mongodb://localhost:27017/career_intelligence`.

2. **Start MongoDB**

   ```bash
   npm run docker:db
   ```

3. **Install dependencies**

   ```bash
   npm run install:all
   ```

4. **Run API + client**

   ```bash
   cd ..
   npm run dev
   ```

   - App: `http://localhost:5173` (Vite proxies `/api` and `/uploads` to port 5000)
   - API: `http://localhost:5000`

## Environment

See `.env.example` for `MONGODB_URI`, `JWT_SECRET`, `GEMINI_API_KEY`, and `CLIENT_URL`.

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

- Use a strong `JWT_SECRET` and managed MongoDB in production.
- Prefer object storage (S3, etc.) for uploads instead of local disk when horizontally scaled.
- Keep AI keys server-side only.
