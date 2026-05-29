# Deal Advisor Intelligence

Trainable India PE & M&A league-table scoring tool powered by Venture Intelligence data.

## Structure

```
frontend/   — static HTML/JS app (deployed to Vercel)
backend/    — Node.js/Express API (deployed to Render, for future server-side features)
```

## Frontend

Pure static site — no build step. Open `frontend/Deal Advisor Intelligence.html` directly in a browser, or deploy to any static host.

**Vercel deployment:** point the root directory to `frontend/` in the Vercel dashboard.

## Backend

Minimal Express scaffold with a `/health` endpoint. Ready to add API routes.

```bash
cd backend
cp .env.example .env   # fill in ALLOWED_ORIGINS with your Vercel URL
npm install
npm run dev
```

**Render deployment:** `render.yaml` at the repo root configures the service automatically. Set the `ALLOWED_ORIGINS` environment variable in the Render dashboard after your Vercel URL is known.
