# AI Resume Analyzer SaaS

Production-style resume analyzer with JWT auth, a React dashboard, Express API, MongoDB persistence, resume parsing, skill matching, optional Gemini suggestions, upload history, charts, dark mode, and PDF export.

## Folder Structure

```text
Resume_Analyzer/
├── client/                 # React + Vite + Tailwind app
│   └── src/
│       ├── components/
│       ├── context/
│       ├── pages/
│       └── services/
├── server/                 # Express + MongoDB API
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── uploads/
│   └── server.js
├── data/                   # Existing skill data and weights
├── utils/                  # Legacy Python analyzer utilities
├── .env.example
└── package.json
```

## Features

- Signup and login with bcrypt password hashing and JWT authentication
- Protected frontend routes and protected backend APIs
- Resume upload for PDF and DOCX using Multer
- Resume parsing, skill extraction, keyword gaps, score, and suggestions
- Optional Gemini-powered improvements when `GEMINI_API_KEY` is configured
- MongoDB schemas for users and resume analyses
- Dashboard with analysis stats and upload history
- Results page with score visualization, skill gaps, and PDF export
- Career Intelligence hub with interview simulation, Career DNA, ATS simulation,
  career prediction, recruiter scan, persona feedback, skill evolution, resume rewriting,
  graph career map, and contextual AI coach
- Responsive Tailwind UI with dark mode

## API Endpoints

- `POST /api/auth/signup`
- `POST /api/auth/login`
- `GET /api/user/profile`
- `POST /api/resume/upload`
- `GET /api/resume/history`
- `GET /api/resume/:id`
- `GET /api/intelligence/:resumeId/overview`
- `POST /api/intelligence/:resumeId/interview/start`
- `POST /api/intelligence/:resumeId/interview/answer`
- `POST /api/intelligence/:resumeId/skill-evolution`
- `POST /api/intelligence/:resumeId/rewrite-line`
- `POST /api/intelligence/:resumeId/coach`

## Environment

Copy `.env.example` to `.env` and fill in real values:

```env
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/resume_analyzer?retryWrites=true&w=majority&appName=<app-name>
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
GEMINI_API_KEY=replace-with-your-gemini-api-key
GEMINI_MODEL=gemini-1.5-flash
MAX_UPLOAD_MB=8
```

For the client, optionally create `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

## Run Locally

Install dependencies:

```bash
npm install
npm run install:all
```

Start MongoDB locally, then run both apps:

```bash
npm run dev
```

Open the app at `http://localhost:5173`. The API runs at `http://localhost:5000`.

## Production Notes

- Use a strong `JWT_SECRET` and managed MongoDB in production.
- Store uploaded files in object storage such as S3 instead of local disk for multi-server deployments.
- Set `CLIENT_URL` to the deployed frontend origin.
- Keep `GEMINI_API_KEY` server-side only.
