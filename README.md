# SwiftParcel – Courier Booking & Tracking System

ITUE301 Advanced Web Development Frameworks · Open-Book Practical Exam · **Set A**
Stack: React (Vite) + Express.js + MongoDB (Mongoose) · jsonwebtoken, bcrypt, node-cache, Node.js `EventEmitter`

```
/backend   Express API (models, middleware, routes, events, listeners, utils, scripts/seed.js)
/frontend  React + Vite app (components, pages, context, utils)
```

## 1. MongoDB setup

1. Install MongoDB locally (or create a free Atlas cluster) and copy the connection string.
2. `cd backend && cp .env.example .env` and fill in `MONGO_URI`, `JWT_SECRET`, `PORT`.
3. Seed hubs (4 hubs, one with `isOperational: false`) and a demo agent account:
   ```bash
   npm run seed
   ```
   Agent login: `agent@swiftparcel.com` / `agent123` (role set directly in the DB; `/auth/register` always creates `customer`).

## 2. Run the backend

```bash
cd backend
npm install
npm start          # or: node server.js   (http://localhost:5000)
```

## 3. Run the frontend

```bash
cd frontend
npm install
cp .env.example .env     # VITE_API_URL=http://localhost:5000/api/v1
npm run dev              # http://localhost:5173
npm run build            # production build (used for the bundle-size table)
```

## 4. API summary (`/api/v1`)

| Method | Endpoint | Access |
|---|---|---|
| POST | /auth/register | Public (role forced to `customer`) |
| POST | /auth/login | Public (JWT `{id, role}`, 1h) |
| GET | /hubs | Public (node-cache, `X-Cache: HIT/MISS`) |
| PATCH | /hubs/:id | Agent (toggles `isOperational`, invalidates cache) |
| POST | /parcels | Customer |
| GET | /parcels/my | Customer |
| PATCH | /parcels/:id/cancel | Owner only |
| PATCH | /parcels/:id/status | Agent (forward-only, one step) |

Middleware pipeline: `requestLogger → cors → express.json() → routers (authGuard / authorize / validateParcel) → 404 → errorHandler`.

## 5. Richardson Maturity Model (Task 3)

**Level 2.** The API models resources as distinct URIs (`/hubs`, `/parcels`, `/parcels/my`) and uses HTTP verbs (GET/POST/PATCH) with meaningful status codes (200/201/400/401/403/404/409/500).
It does not return hypermedia links (HATEOAS), so it does not reach Level 3.

## 6. Bundle size (Task 2) – measured with `npm run build`

| Build | Main JS bundle (`index-*.js`) | Separate chunk |
|---|---|---|
| Before lazy loading (static `import AgentPanel`) | 171.89 kB (gzip 55.94 kB) | none |
| After lazy loading (`React.lazy` + `Suspense`) | 172.78 kB (gzip 56.35 kB) | `AgentPanel-*.js` 0.26 kB (gzip 0.21 kB) |

The main bundle is marginally larger after lazy-loading because the `AgentPanel` placeholder is tiny and `lazy`/`Suspense` add a little code. The benefit is architectural: the panel is now a separate chunk that is downloaded only when `/agent` is opened, and it grows in value as the panel gets heavier (tables, charts, etc.).

Evidence to capture for the PDF: (a) `npm run build` terminal output showing `AgentPanel-*.js`; (b) DevTools → Network → Slow 3G, load `/my-parcels` (chunk absent), then open `/agent` (chunk requested).

## 7. Cache response times (Task 5b) – fill in from Postman

`GET http://localhost:5000/api/v1/hubs` — the first call after start / after a hub PATCH / after 60 s is a MISS.

| Run | MISS (ms) | HIT (ms) |
|---|---|---|
| 1 | _fill_ | _fill_ |
| 2 | _fill_ | _fill_ |
| 3 | _fill_ | _fill_ |
| **Average** | _fill_ | _fill_ |

Interpretation (one sentence): _e.g. "HIT responses are served from process memory without a MongoDB round-trip, so they are noticeably faster than MISS responses."_

## 8. Event-driven processing (Task 5c)

`events/parcelEvents.js` exports one shared `EventEmitter` subclass instance. `POST /parcels` saves the parcel, emits `parcel-booked` `{ trackingId, destinationCity, email }` and immediately sends `201`. `listeners/notificationListener.js` (loaded once in `server.js`) simulates a 2-second SMS, logging `[NOTIFY] start` / `[NOTIFY] done` with timestamps inside `try/catch`.

Expected console order (capture this for the PDF):
```
[POST] [/api/v1/parcels] [201] [38.2 ms]
[NOTIFY] start  2026-12-08T...Z - SMS for SP... 
[NOTIFY] done   2026-12-08T...Z - SMS sent for SP...     <- ~2 s later
```

## 9. Scaling analysis (Task 5d)

With 3 instances behind a load balancer, each instance has its **own** `node-cache`, so a hub update invalidates the cache only on the instance that handled the PATCH; the other two keep serving stale data for up to 60 s and hit/miss rates become inconsistent. The in-process `EventEmitter` only delivers to listeners in the same process, so events are lost if that instance crashes or restarts and there is no retry, back-pressure or way for another instance to process them. Replace `node-cache` with a shared cache such as **Redis** (one source of truth and shared invalidation), and the `EventEmitter` with a durable message queue/broker (**RabbitMQ, Kafka or BullMQ on Redis**) consumed by worker processes. This keeps the API instances **stateless** — any instance can serve any request, instances can be added or killed freely, and state lives in MongoDB, Redis and the queue instead of process memory.

## 10. Error mapping (Task 4)

| Case | Status | Example response |
|---|---|---|
| Mongoose `ValidationError` | 400 | `{ success:false, message:"Validation failed", errors:["Weight must not exceed 30 kg"] }` |
| Duplicate key (code 11000) | 409 | `{ success:false, message:"Duplicate value: email already exists" }` |
| `CastError` (bad ObjectId) | 400 | `{ success:false, message:"Invalid originHubId: abc" }` |

## 11. Screenshots checklist for `[24DIT033]_SetA_Report.pdf`

1. MyParcelsPage with ParcelCards, status badges and the filter
2. Postman: `POST /api/v1/parcels` → 201
3. Postman: a 400 or 409 response (Task 4)
4. Build output with the `AgentPanel` chunk + Network tab under Slow 3G
5. Postman headers: `X-Cache: MISS` then `HIT`
6. Console: POST response logged before `[NOTIFY] done`
7. MongoDB Compass/Atlas: a saved Parcel document

## 12. Submission

Repo name: `itue301-exam-[roll-number]-[batch]` (public). Do not commit `.env`; `.env.example` files are included.
