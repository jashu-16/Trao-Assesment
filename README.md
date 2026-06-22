# Trao AI Travel Planner

A production-grade, multi-user AI Travel Planner powered by **Google Gemini 2.0 Flash**. Users generate personalized day-by-day itineraries, budget breakdowns, hotel recommendations, and a weather-aware packing list — all in seconds.

---

## Live Demo

- **Frontend**: `https://your-frontend.vercel.app`
- **Backend API**: `https://your-backend.vercel.app`

---

## Tech Stack

| Layer | Technology | Justification |
|---|---|---|
| Frontend | Next.js 14 (App Router) + TypeScript | SSR, file-based routing, React Server Components |
| Styling | Tailwind CSS v3 | Utility-first, responsive, required by spec |
| Backend | Express.js + TypeScript | Mature, performant, excellent middleware ecosystem |
| Database | MongoDB Atlas + Mongoose | Flexible schema ideal for nested JSON itinerary data |
| Auth | JWT (access + refresh) + bcryptjs | Stateless, scalable; refresh token in HttpOnly cookie prevents XSS |
| AI | Google Gemini 2.0 Flash | Fast structured JSON output via `responseMimeType: "application/json"` |
| Deployment | **Both on Vercel** | Single platform, zero-config, free tier |

---

## Project Structure

```
ai-travel-planner/
├── backend/
│   ├── api/index.ts          # Vercel serverless entry point
│   ├── src/
│   │   ├── config/db.ts      # MongoDB with serverless connection caching
│   │   ├── middleware/       # auth, errorHandler, rateLimiter
│   │   ├── models/           # User, Trip (Mongoose schemas)
│   │   ├── controllers/      # authController, tripController
│   │   ├── routes/           # authRoutes, tripRoutes
│   │   ├── services/         # geminiService (AI abstraction)
│   │   └── app.ts            # Express app (no listen())
│   ├── server.ts             # Local dev only
│   └── vercel.json           # Routes all traffic to api/index.ts
└── frontend/
    └── src/
        ├── app/              # Next.js App Router pages
        ├── components/       # ui/, trip/, packing/
        ├── context/          # AuthContext (in-memory token)
        ├── lib/api.ts        # Axios + interceptors
        └── types/index.ts    # Shared TypeScript types
```

---

## Local Setup

### Prerequisites
- Node.js 18+ (LTS)
- MongoDB Atlas account (free tier)
- Google AI Studio API key (free)

### Backend

```bash
cd backend
cp .env.example .env
# Fill in MONGO_URI, JWT_SECRET, JWT_REFRESH_SECRET, GEMINI_API_KEY, CLIENT_ORIGIN
npm install
npm run dev
# Runs on http://localhost:5000
```

### Frontend

```bash
cd frontend
cp .env.example .env.local
# Set NEXT_PUBLIC_API_URL=http://localhost:5000
npm install
npm run dev
# Runs on http://localhost:3000
```

---

## Deployment

### Backend → Vercel

1. Push repo to GitHub
2. Vercel → New Project → Import repo → **Set Root Directory: `backend/`**
3. Add environment variables in Vercel dashboard:
   - `MONGO_URI`, `JWT_SECRET`, `JWT_REFRESH_SECRET`, `GEMINI_API_KEY`
   - `CLIENT_ORIGIN=https://your-frontend.vercel.app`
4. Deploy — Vercel detects `vercel.json` and builds `api/index.ts` as a serverless function

### Frontend → Vercel

1. Vercel → New Project → Import same repo → **Set Root Directory: `frontend/`**
2. Add environment variable:
   - `NEXT_PUBLIC_API_URL=https://your-backend.vercel.app`
3. Deploy

---

## Architecture

```
Next.js Client (Vercel)
    │ REST (JWT Bearer token)
    ▼
Express API (Vercel Serverless)
    │ JWT Auth Middleware (req.user injection)
    ├── /api/auth/*  ─── MongoDB Users
    └── /api/trips/* ─── MongoDB Trips + Gemini API
```

---

## Authentication & Authorization

- **Registration**: Password hashed with bcryptjs (salt rounds=12). Generic error messages prevent user enumeration.
- **Login**: Returns short-lived **access token** (15min, stored in memory) + long-lived **refresh token** (7 days, HttpOnly cookie — immune to XSS).
- **Session restore**: On app load, frontend silently calls `/api/auth/refresh` to hydrate state.
- **Axios interceptors**: Auto-attach access token; on 401, silently refresh and retry with queue handling for concurrent requests.
- **Data isolation**: Every MongoDB query scoped by `{ userId: req.user.id }`. Ownership mismatch returns **403 Forbidden** (not 404 — prevents resource enumeration attacks).

---

## AI Agent Design

The AI agent uses **Google Gemini 2.0 Flash** via the REST API with `responseMimeType: "application/json"` to enforce structured output (no parsing of markdown-wrapped JSON).

Two AI operations:
1. **Full trip generation** (`POST /api/trips`): Generates complete itinerary, hotels, budget, and packing list in one call.
2. **Day regeneration** (`POST /api/trips/:id/regenerate-day`): Regenerates a single day with user-provided instructions, using existing itinerary as context to avoid repetition.

**Resilience**: `fetchWithRetry` utility implements exponential backoff (5 retries: 1s → 2s → 4s → 8s → 16s) on 429 (rate limit) and 500 errors.

---

## Creative Custom Feature: AI Weather-Aware Packing Assistant

**Problem**: Generic packing lists don't account for the specific activities in your itinerary. A hiker in Tokyo needs hiking boots; a museum-goer doesn't.

**Solution**: After generating the itinerary, Gemini analyzes both the destination's regional climate AND the specific activities planned (e.g., "Day 3: Hiking in Mount Fuji") to generate a categorized packing list:

- **Documents**: Passport, visa, insurance
- **Clothing**: Climate-appropriate wear (e.g., rain gear for humid destinations)
- **Gear**: Activity-specific equipment (e.g., hiking boots if hiking is planned)
- **Toiletries**: High SPF sunscreen for beach destinations, etc.

The list is interactive — check/uncheck items, progress bar shows completion percentage. State persists to MongoDB.

---

## API Routes

| Method | Route | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | No | Register user |
| POST | `/api/auth/login` | No | Login |
| POST | `/api/auth/refresh` | Cookie | Refresh access token |
| POST | `/api/auth/logout` | No | Clear refresh cookie |
| GET | `/api/auth/me` | JWT | Get current user |
| GET | `/api/trips` | JWT | Get all user trips |
| POST | `/api/trips` | JWT | Generate new trip |
| GET | `/api/trips/:id` | JWT | Get single trip |
| PUT | `/api/trips/:id` | JWT | Update trip |
| DELETE | `/api/trips/:id` | JWT | Delete trip |
| POST | `/api/trips/:id/regenerate-day` | JWT | Regenerate a day |
| POST | `/api/trips/:id/days/:day/activities` | JWT | Add activity |
| DELETE | `/api/trips/:id/days/:day/activities/:actId` | JWT | Remove activity |

---

## Security Measures

- Helmet.js for HTTP security headers
- CORS restricted to frontend origin
- Rate limiting: 100/15min global, 5/15min auth, 10/hr AI generation
- `express-mongo-sanitize` prevents NoSQL injection
- Body size limited to 10kb
- Passwords hashed with bcryptjs (salt=12)
- Access tokens in memory (XSS-safe), refresh tokens in HttpOnly cookie (XSS-immune)
- Generic auth error messages prevent user enumeration

---

## Key Design Decisions & Trade-offs

1. **Serverless Express on Vercel** vs Render: Reduces operational overhead, free tier, single platform. Trade-off: cold starts (~500ms), in-memory rate limiting not shared across instances.

2. **MongoDB connection caching**: Global cache object on `global.mongooseCache` reuses connections across warm serverless invocations — critical to avoid connection pool exhaustion.

3. **`status` field on Trip**: Created with `status: "generating"` before AI call, updated to `"ready"` or `"error"`. Enables proper loading UX without polling.

4. **403 on ownership mismatch** (not 404): Prevents malicious users from discovering other users' resource IDs through timing attacks.

5. **Gemini `responseMimeType: "application/json"`**: Forces structured output — eliminates fragile regex parsing of markdown code blocks.

---

## Known Limitations

- No real-time weather API — packing list uses Gemini's regional climate knowledge
- Rate limiting state not shared across serverless instances (needs Redis for production)
- No email verification on registration
- Gemini generation takes 15-30s — no streaming (REST API limitation)
