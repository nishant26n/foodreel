# FoodReels Backend

Production-style backend for a short-video food discovery platform. Users scroll food videos and tap through to Zomato to order. Built with Node.js, Express, TypeScript, Prisma, and SQLite.

## Stack

- Node.js 20+, TypeScript (strict)
- Express 4
- Prisma ORM + SQLite (dev)
- JWT auth + bcrypt
- Zod request validation
- morgan HTTP logging
- express-rate-limit
- helmet + cors

## Setup

```bash
# 1. Install
npm install

# 2. Env
cp .env.example .env
# (edit JWT_SECRET for anything beyond local dev)

# 3. Migrate DB
npx prisma migrate dev --name init

# 4. Seed (10 users + 30 videos)
npm run seed

# 5. Run dev server
npm run dev
```

Server boots at `http://localhost:4000`. Base path for all endpoints is `/api`.

Demo account (created by seed):

- email: `user1@foodreels.dev`
- password: `Password123!`

## Scripts

| Script                  | What it does                       |
| ----------------------- | ---------------------------------- |
| `npm run dev`           | Start dev server (ts-node-dev)     |
| `npm run build`         | Compile TS → `dist/`               |
| `npm start`             | Run compiled build                 |
| `npm run prisma:migrate`| Run Prisma migrations              |
| `npm run prisma:generate`| Regenerate Prisma client           |
| `npm run seed`          | Seed sample users + videos         |

## Endpoints

All endpoints are mounted under `/api`. Auth header: `Authorization: Bearer <token>`.

### Health

| Method | Path          | Auth | Notes              |
| ------ | ------------- | ---- | ------------------ |
| GET    | `/api/health` | —    | Liveness probe     |

### Auth

| Method | Path                 | Auth | Body                      |
| ------ | -------------------- | ---- | ------------------------- |
| POST   | `/api/auth/register` | —    | `{ email, password }`     |
| POST   | `/api/auth/login`    | —    | `{ email, password }`     |
| GET    | `/api/auth/me`       | ✅   | —                         |

`password` must be ≥ 8 chars. `/register` and `/login` are rate-limited (10 / 15 min).

### Videos

| Method | Path                  | Auth | Notes                                                                 |
| ------ | --------------------- | ---- | --------------------------------------------------------------------- |
| POST   | `/api/videos`         | ✅   | Body: `{ title, videoUrl, dishName, restaurantName, location, thumbnail? }`. `videoUrl` is **HTTPS only** and **unique** (duplicate → 409). Field limits: `title` 3-100, `dishName` 2-50, `restaurantName` 2-100, `location` 2-50. Generic values (`food`, `test`, `sample`, …) are rejected. Returns `{ success, data }`. If `thumbnail` is omitted and `videoUrl` is Cloudinary-hosted, a poster-frame JPG (`so_0`) is derived automatically. |
| POST   | `/api/videos/upload`  | ✅   | **One-shot publish.** `multipart/form-data` with `file` (video/*, ≤10MB) + form fields `title`, `dishName`, `restaurantName`, `location`. Validates metadata first, streams to Cloudinary, creates the Video row in one call, and returns `{ success, data }`. Use this when the client has a file to upload; use `POST /api/videos` when it already has the Cloudinary URL. |
| GET    | `/api/videos`         | —    | `?page=1&limit=20` (optional auth decorates `isLiked`/`isSaved`)      |
| GET    | `/api/videos/:id`     | —    | Single video (optional auth)                                          |
| DELETE | `/api/videos/:id`     | ✅   | Owner only (403 otherwise)                                            |

### Interactions

| Method | Path                       | Auth | Body                   | Returns              |
| ------ | -------------------------- | ---- | ---------------------- | -------------------- |
| POST   | `/api/videos/:id/like`     | ✅   | —                      | `{ liked: boolean }` |
| POST   | `/api/videos/:id/watch`    | ✅   | `{ watchTime: number }`| `{ id, watchTime }`  |
| POST   | `/api/videos/:id/save`     | ✅   | —                      | `{ saved: boolean }` |

### Feed

| Method | Path                   | Auth | Notes                                       |
| ------ | ---------------------- | ---- | ------------------------------------------- |
| GET    | `/api/feed?page=1&limit=20` | ✅ | Preference-ranked; trending fallback        |

### Upload

| Method | Path           | Auth | Body                                                | Returns                                                 |
| ------ | -------------- | ---- | --------------------------------------------------- | ------------------------------------------------------- |
| POST   | `/api/upload`  | ✅   | `multipart/form-data`, field `file` (video/*, ≤10MB) | `{ success: true, data: { url, publicId, bytes, ... } }` |

Videos are streamed in-memory to Cloudinary (`resource_type: 'video'`). Requires `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` in `.env`.

**Two upload flows:**

```
# One-shot (simplest — use this when client has the file):
POST /api/videos/upload  (multipart: file=<video>, title, dishName, restaurantName, location)
  → { success, data: { id, videoUrl, searchQuery, orderLinks, ... } }

# Two-step (use when Cloudinary URL is already known, e.g. SDK-based upload):
1. POST /api/upload      (multipart: file=<video>)    → { success, data: { url, ... } }
2. POST /api/videos      (json: { videoUrl: <url>, title, dishName, restaurantName, location })
   → { success, data: { id, videoUrl, searchQuery, orderLinks, ... } }

# Either flow, the new video is visible via:
GET  /api/videos
GET  /api/feed
```

If the frontend omits `thumbnail`, the server derives `https://res.cloudinary.com/<cloud>/video/upload/so_0/<path>.jpg` from the Cloudinary `videoUrl`. Non-Cloudinary URLs leave `thumbnail: null`.

Feed algorithm:

1. Collect `dishName`s from the caller's last 50 likes.
2. If empty → trending (videos ordered by like count desc).
3. Otherwise rank candidates by `relevance*1000 + likeCount`, descending; exclude already-liked videos; top up with trending if the page isn't full.

Every video response includes a `searchQuery` plus `orderLinks` to three platforms — computed dynamically, not stored:

```jsonc
{
  "searchQuery": "Moti Mahal Delhi",           // restaurantName + location (falls back to dishName + location)
  "orderLinks": {
    "zomato":     "https://www.zomato.com/search?q=Moti%20Mahal%20Delhi",
    "swiggy":     "https://www.swiggy.com/search?query=Moti%20Mahal%20Delhi",
    "googleMaps": "https://www.google.com/maps/search/?api=1&query=Moti%20Mahal%20Delhi"
  }
}
```

The frontend's **Order** button should present these as choices (Open in Zomato / Swiggy / Maps / Copy search text) rather than redirecting to a single platform.

## Example curl flow

```bash
# Register (or reuse seed demo user)
curl -s -X POST http://localhost:4000/api/auth/register \
  -H 'Content-Type: application/json' \
  -d '{"email":"new@foodreels.dev","password":"Password123!"}'

# Login
TOKEN=$(curl -s -X POST http://localhost:4000/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"user1@foodreels.dev","password":"Password123!"}' | jq -r .token)

# Current user
curl -s http://localhost:4000/api/auth/me -H "Authorization: Bearer $TOKEN"

# Create a video
curl -s -X POST http://localhost:4000/api/videos \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{"title":"Fresh Margherita","videoUrl":"https://cdn.example.com/v1.mp4","thumbnail":"https://picsum.photos/540/960","dishName":"Pizza","restaurantName":"Slice House","location":"Mumbai"}'

# List (paginated)
curl -s 'http://localhost:4000/api/videos?page=1&limit=5'

# Like / save / watch
VIDEO_ID=<id-from-above>
curl -s -X POST http://localhost:4000/api/videos/$VIDEO_ID/like  -H "Authorization: Bearer $TOKEN"
curl -s -X POST http://localhost:4000/api/videos/$VIDEO_ID/save  -H "Authorization: Bearer $TOKEN"
curl -s -X POST http://localhost:4000/api/videos/$VIDEO_ID/watch -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' -d '{"watchTime":12}'

# Personalised feed
curl -s http://localhost:4000/api/feed -H "Authorization: Bearer $TOKEN"
```

## Project layout

```
src/
  app.ts               express app factory
  server.ts            bootstrap + listen
  config/env.ts        zod-validated env loader
  prisma/client.ts     singleton PrismaClient
  controllers/         thin handlers; delegate to services
  services/            business logic (auth, video, interaction, feed)
  routes/              router wiring
  middlewares/         auth, validate, rate limit, error handler
  utils/               jwt, password, pagination, zomato, asyncHandler, HttpError
  types/express.d.ts   Request.user augmentation
prisma/
  schema.prisma
  seed.ts              10 users + 30 videos
```

## Notes

- SQLite is used for development only — swap `provider` / `DATABASE_URL` in `prisma/schema.prisma` for Postgres in prod and re-run migrations.
- File uploads are out of scope per the current spec — clients POST `videoUrl` / `thumbnail` URLs directly.
- Rate limiting is in-memory; behind a load balancer use Redis-backed store.
