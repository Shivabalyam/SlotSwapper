SlotSwapper
============

Peer-to-peer time-slot scheduling app where users mark calendar slots as swappable and can request swaps with other users. MERN stack with MongoDB, Express, React (Vite), Node. Includes JWT auth, swap workflows with transactional safety, tests, Docker, seed data, and Postman collection.

Tech stack
- Backend: Node.js, Express, Mongoose, JWT, bcrypt, Jest + supertest
- Frontend: React + Vite, React Router, Axios, Tailwind (minimal)
- Database: MongoDB
- Container: Docker, docker-compose

Monorepo structure

```
backend/
  src/
    config/
    controllers/
    middleware/
    models/
    routes/
    scripts/
    app.js
    server.js
  tests/
  Dockerfile
  package.json
frontend/
  src/
    api.js
    main.jsx
    App.jsx
    pages/
    components/
    context/
  index.html
  Dockerfile
  package.json
docker-compose.yml
.env.example
README.md
postman_collection.json
```

Environment variables

Copy `.env.example` to `.env` (root and backend can share the same vars). Do not commit secrets.

```
MONGO_URI=mongodb://localhost:27017/slotswapper
JWT_SECRET=replace_me
PORT=4000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

Backend setup

1) Local

```
cd backend
npm install
npm run dev
```

2) Tests

```
cd backend
npm test
```

3) Seed data

```
cd backend
npm run seed
```

Frontend setup

```
cd frontend
npm install
npm run dev
```

Docker (recommended)

```
docker-compose up --build
```

API endpoints

| Method | Path | Description | Auth |
|---|---|---|---|
| POST | /api/auth/signup | Create account (name, email, password) | No |
| POST | /api/auth/login | Login and receive JWT | No |
| POST | /api/events | Create event | Yes |
| GET | /api/events/me | List my events | Yes |
| PATCH | /api/events/:id | Update event (title, times, status) | Yes |
| DELETE | /api/events/:id | Delete event (optional) | Yes |
| GET | /api/swappable-slots | List others' swappable events | Yes |
| POST | /api/swap-request | Create swap request { mySlotId, theirSlotId } | Yes |
| GET | /api/requests | Incoming and outgoing requests | Yes |
| POST | /api/swap-response/:requestId | Accept/Reject { accept: boolean } | Yes |

Curl examples (replace TOKEN)

```
curl -X POST http://localhost:4000/api/auth/signup -H 'Content-Type: application/json' -d '{"name":"A","email":"a@example.com","password":"pass123"}'

curl -X POST http://localhost:4000/api/auth/login -H 'Content-Type: application/json' -d '{"email":"a@example.com","password":"pass123"}'

curl -H "Authorization: Bearer TOKEN" http://localhost:4000/api/events/me

curl -X POST http://localhost:4000/api/events -H 'Content-Type: application/json' -H "Authorization: Bearer TOKEN" -d '{"title":"Meet","startTime":"2025-11-10T10:00:00Z","endTime":"2025-11-10T11:00:00Z","status":"SWAPPABLE"}'
```

Design notes

- Events have `status` enum: BUSY, SWAPPABLE, SWAP_PENDING. Swap request sets both events to SWAP_PENDING to prevent parallel swaps.
- Swap acceptance uses a MongoDB transaction (session). If not supported, logic validates current statuses and ownership to avoid races.
- SwapRequest tracks requester, responder, offered slot (`mySlot`), target slot (`theirSlot`), and status PENDING/ACCEPTED/REJECTED.

Assumptions & limitations

- Real-time updates are not included; clients refresh after actions.
- Users cannot swap with themselves; marketplace excludes own events.
- Minimal UI and validation in frontend; server validates all inputs.

Running e2e locally

1) Start with Docker: `docker-compose up --build`.
2) Open frontend at `http://localhost:5173` and backend at `http://localhost:4000`.
3) Use seed accounts or create your own.

Postman collection

Import `postman_collection.json` from repo root.

Deployment notes

- Backend: containerize and deploy to a service like Render/Heroku/Dokku; set env vars, connect to managed MongoDB (Atlas).
- Frontend: build and deploy to Netlify/Vercel; set `VITE_API_BASE` to backend URL.

Commit history suggestion

1) init: scaffold monorepo
2) backend: models + auth
3) backend: events APIs
4) backend: swap request APIs
5) backend: swap response with transactions
6) backend: tests + seed
7) frontend: auth pages
8) frontend: dashboard, marketplace, requests
9) docker: compose + Dockerfiles
10) docs: README + Postman

Local quickstart commands

```
cd backend && npm install && cd ../frontend && npm install && cd ..
cd backend && npm run seed
docker-compose up --build
```


