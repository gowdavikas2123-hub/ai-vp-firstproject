# NetConnect AI MVP

Production-ready MVP for event networking with attendee discovery, mutual interests, AI recommendations, and shareable badges.

## Folder Structure

- `client` - React + Tailwind frontend
- `server` - Node.js + Express + MongoDB backend
- `ai-service` - FastAPI recommendation service using TF-IDF + cosine similarity

## 1) Backend Setup (server)

1. Install dependencies:
   - `cd server`
   - `npm install`
2. Configure env:
   - copy `.env.example` to `.env`
   - set `MONGO_URI`, `JWT_SECRET`, `AI_SERVICE_URL`, `CLIENT_URL`
3. Start backend:
   - `npm run dev`
4. Seed sample data:
   - `npm run seed`

### Backend APIs

- Auth
  - `POST /api/auth/register`
  - `POST /api/auth/login`
- Users
  - `GET /api/users`
  - `GET /api/users/:id`
- Interests
  - `POST /api/interests/send`
  - `GET /api/interests/received?userId=...`
  - `GET /api/interests/sent?userId=...`
- AI
  - `GET /api/recommendations/:userId`
- Badge
  - `GET /api/badge/:userId`
- Chat (mutual matches only)
  - `GET /api/chat/conversations`
  - `GET /api/chat/messages/:otherUserId`
  - `POST /api/chat/delivered/:otherUserId`
  - `POST /api/chat/read/:otherUserId`
  - `POST /api/chat/send`

## 2) Frontend Setup (client)

1. Install dependencies:
   - `cd client`
   - `npm install`
2. Configure env:
   - copy `.env.example` to `.env`
3. Start frontend:
   - `npm run dev`

### Pages

- Login/Register
- Dashboard (attendees + recommendations + filters)
- Profile page
- Interests page (sent/received/mutual statuses)
- Badge generator page (download + share text)

## 3) AI Service Setup (ai-service)

1. Create virtual env and install:
   - `cd ai-service`
   - `python -m venv .venv`
   - `.venv\\Scripts\\activate` (Windows)
   - `pip install -r requirements.txt`
2. Start service:
   - `uvicorn main:app --host 0.0.0.0 --port 8000 --reload`

### AI Logic

- Builds profile text from `skills + interests + goals`
- TF-IDF vectorization via scikit-learn
- Cosine similarity ranking
- Returns top 5 matches from the same event (excluding self)

## 4) Integration Flow

1. User logs in from frontend (`client`) to backend (`server`)
2. Dashboard calls `/api/users` for same-event attendee discovery
3. Interest actions call `/api/interests/send`
4. Backend recommendation route calls `ai-service /recommend`
5. Badge page downloads image from `/api/badge/:userId`

## Notes

- Real-time mutual-match notifications and chat delivery are included (Socket.IO).
- Chat UI includes conversation sidebar, unread badges, and typing indicators.
- Unread counts are persisted server-side and survive refresh/login.
- Messages display day grouping and per-message timestamps.
- Message receipts are supported: `sent`, `delivered`, `seen`.
- LinkedIn-style share text is included on the badge page.

## Hardening Included

- Request validation for auth and interest APIs
- Centralized Express 404 + error middleware
- Pagination support on `GET /api/users` via `page` and `limit`
- Sender identity on interests now comes from JWT (not request body)
- Real-time mutual match notifications via Socket.IO (`mutual_match` event)
