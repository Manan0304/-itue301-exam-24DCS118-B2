# SwiftParcel Courier Booking & Tracking System

Set A implementation for ITUE301. It uses React, Express.js, MongoDB, Mongoose, JWT and bcrypt.

## Project structure

- `frontend/` - Vite React application
- `backend/` - Express REST API
- `backend/models/` - Customer, Hub and Parcel Mongoose schemas
- `backend/middleware/` - logger, JWT guard, role authorization and parcel validation
- `backend/events/` and `backend/listeners/` - shared EventEmitter notification flow

## Frontend setup

```powershell
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open the Vite URL (normally `http://localhost:5173`). `VITE_API_URL` must point to the Express server.

## Backend setup

Install MongoDB Community Server or use MongoDB Atlas. For local MongoDB, create `backend/.env` from `.env.example` and set `MONGO_URI`.

```powershell
cd backend
npm install
cp .env.example .env
npm run seed
npm start
```

The required start command is `npm start`, which runs `node server.js`. The API is available at `http://localhost:5000/api/v1/`.

The seed account is `agent@swiftparcel.com` with password `Agent@123`. Customers can register from the login page.

To add display examples for the ABC customer, run `npm run seed:demo` from `backend/`. This creates `abc@swiftparcel.com` (password `Abc@123`) if needed and adds one parcel for each status; rerunning the command does not duplicate those examples. Sign in as ABC and open My Parcels to see the coloured status pills.

## MongoDB setup

1. Start MongoDB locally or create a database in MongoDB Atlas.
2. Set `MONGO_URI` in `backend/.env`.
3. Run `npm run seed` to create the three required hubs and a test agent.
4. Use MongoDB Compass or mongosh to verify `Customer`, `Hub`, and `Parcel` collections.

## API level

This API reaches Richardson Maturity Model Level 2. It uses resource-oriented URLs and HTTP methods, with distinct status codes for success and failure. HATEOAS links are not implemented.

## Lazy-loading bundle evidence

| Build | Main JS bundle | Separate chunk |
|---|---:|---|
| Before lazy loading | 269.42 kB | None |
| After lazy loading | 270.66 kB | `AgentPanel-DzdIzHnU.js`, 0.63 kB |

The measured build output shows `AgentPanel-czlsQYYb.js` as a separate chunk. Open `/agent` in DevTools Network with Slow 3G to observe this chunk download only on that route.

## GET /api/v1/hubs cache measurement

Use Postman or Thunder Client repeatedly after starting the server. Capture the first request after cache invalidation as MISS and subsequent requests as HIT.

| Request | Response header | Response time (ms) |
|---|---|---:|
| MISS 1 | MISS | Measure and record |
| MISS 2 | MISS | Measure and record |
| MISS 3 | MISS | Measure and record |
| HIT 1 | HIT | Measure and record |
| HIT 2 | HIT | Measure and record |
| HIT 3 | HIT | Measure and record |

Example interpretation: cache hits should have substantially lower average latency because they avoid a MongoDB query and deserialize JSON from memory.

## Database error evidence

The global error handler maps Mongoose `ValidationError` to HTTP 400 with a message list, duplicate key `11000` to HTTP 409, and `CastError` to HTTP 400. For example, registering the same email twice returns `409` with `{"success":false,"message":"Duplicate value"}`.

## Scaling analysis

Running node-cache inside three backend instances makes the cache instance-local: one instance may return stale data until its independent TTL expires. It must be replaced with a shared Redis cache whose shared key is invalidated after hub changes. The in-process EventEmitter also only schedules work on the instance that emitted it and loses events on restart or process failure. Notification work should therefore use a durable queue such as Redis/BullMQ or RabbitMQ for stateless instances. Stateless services should keep authentication in JWTs and move shared state to MongoDB, Redis and a message broker.
"# -itue301-exam-24DCS118-B2" 
"# itue301-exam-24DCS118-B2" 
