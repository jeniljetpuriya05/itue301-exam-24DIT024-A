# SwiftParcel — Regional Courier & Parcel Tracking Platform

A full-stack **MERN** platform (**React + Vite**, **Express.js**, **MongoDB + Mongoose**) built for regional parcel booking, live tracking, hub caching, role-based delivery dispatch, and event-driven asynchronous notifications.

---

## 1. Project Folder Structure

```text
24DIT024-AWDF EXAM/
├── .gitignore                        # Ignores node_modules, .env secrets, dist, and logs
├── README.md                         # Project documentation, performance & scaling evidence
│
├── frontend/                         # React (Vite) Frontend (Tasks 1 & 2)
│   ├── .env.example                  # VITE_API_URL template
│   ├── index.html
│   ├── package.json
│   └── src/
│       ├── components/               # Reusable UI & route guards
│       │   ├── NavBar.jsx            # Client-side navigation using <Link>
│       │   ├── ParcelCard.jsx        # Presentational parcel card with status pills & onCancel
│       │   └── ProtectedRoute.jsx    # Redirects unauthenticated users to / & non-agents to /my-parcels
│       ├── context/                  # Global React Context state
│       │   ├── AuthContext.jsx       # { customer, token, role } + login() & logout()
│       │   └── ParcelContext.jsx     # Local parcel state helper
│       ├── pages/                    # Route-level pages
│       │   ├── LoginPage.jsx         # / — JWT login + quick demo accounts
│       │   ├── BookParcelPage.jsx    # /book — Controlled form + derived live charge quote
│       │   ├── MyParcelsPage.jsx     # /my-parcels — API fetch, status filter, cancel action
│       │   └── AgentPanel.jsx        # /agent — Lazy-loaded dispatch table (role: agent)
│       ├── styles/
│       │   └── app.css               # External light-theme component & page stylesheet
│       ├── utils/
│       │   ├── api.js                # Fetch client reading VITE_API_URL & Bearer token
│       │   ├── mockData.js           # Seed hubs, cities, demo profiles
│       │   └── pricing.js            # Charge rule: ₹50 + ₹20*kg (×1.5 express, rounded)
│       ├── App.jsx                   # Routes + React.lazy/Suspense ("Loading agent tools…")
│       ├── main.jsx
│       └── index.css                 # Light theme design tokens & base layout
│
└── backend/                          # Express + Mongoose REST API (Tasks 3, 4 & 5)
    ├── .env.example                  # PORT, MONGO_URI, JWT_SECRET, CORS_ORIGIN template
    ├── package.json
    └── src/
        ├── config/
        │   ├── cache.js              # node-cache instance (60s TTL, key: 'hubs:all')
        │   └── db.js                 # Mongoose connection helper
        ├── controllers/
        │   ├── authController.js     # Register (bcrypt, forced role: customer) & Login (1h JWT)
        │   ├── hubController.js      # GET /hubs (MISS/HIT cache) & PATCH /hubs/:id (invalidate)
        │   └── parcelController.js   # Book, My Parcels, Cancel (owner), Status (forward-only)
        ├── events/
        │   └── parcelEvents.js       # Custom EventEmitter singleton
        ├── listeners/
        │   └── notificationListener.js # Async 2s SMS notification listener (error-safe)
        ├── middleware/
        │   ├── authGuard.js          # Verifies Bearer JWT, attaches req.user = { id, role }
        │   ├── authorize.js          # authorize(...roles) → 403 on unauthorized role
        │   ├── errorHandler.js       # 404 handler & global error mapper (400/409/500, no stack)
        │   ├── requestLogger.js      # Global [METHOD] [PATH] [STATUS] [TIME ms] logger
        │   └── validateParcel.js     # Pre-DB body validation for POST /parcels
        ├── models/
        │   ├── Customer.js           # Collection: Customer (password select: false)
        │   ├── Hub.js                # Collection: Hub (6-digit pincode regex)
        │   └── Parcel.js             # Collection: Parcel + compound index { customerId: 1, createdAt: -1 }
        ├── routes/
        │   ├── authRoutes.js
        │   ├── hubRoutes.js
        │   └── parcelRoutes.js
        ├── utils/
        │   └── pricing.js            # Server-side charge calculation
        ├── app.js                    # Express middleware & router pipeline
        ├── seed.js                   # Seeds 5 hubs (1 non-operational), 1 customer, 1 agent
        └── server.js                 # Registers listener, connects DB, starts HTTP server
```

---

## 2. Quick Setup & Run

### Backend
```bash
cd backend
npm install
# Configure backend/.env (see backend/.env.example)
npm run seed
npm run dev
```
> Default seed credentials:
> - **Customer:** `aarav.patel@swiftparcel.in` / `swift@123`
> - **Agent:** `rohan.agent@swiftparcel.in` / `swift@123`

### Frontend
```bash
cd frontend
npm install
# Configure frontend/.env with VITE_API_URL=http://localhost:5000
npm run dev
```

---

## 3. REST API Endpoints (`/api/v1`)

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/v1/auth/register` | Public | Register customer (`bcrypt` hash, `role` forced to `customer`) |
| `POST` | `/api/v1/auth/login` | Public | Verify password, issue 1h JWT (`{ id, role }`) |
| `GET` | `/api/v1/hubs` | Public | List hubs (`node-cache` 60s TTL, `X-Cache: MISS/HIT`) |
| `PATCH` | `/api/v1/hubs/:id` | Agent | Toggle `isOperational` & invalidate `hubs:all` cache |
| `POST` | `/api/v1/parcels` | Customer | Validate hub, compute charge server-side, emit `parcel-booked` (`201`) |
| `GET` | `/api/v1/parcels/my` | Customer | List logged-in customer's parcels sorted newest first (`populate`) |
| `PATCH` | `/api/v1/parcels/:id/cancel` | Owner | Cancel `booked` parcel (`403` if not owner, `400` if not `booked`) |
| `PATCH` | `/api/v1/parcels/:id/status` | Agent | Forward-only status transition (`booked → in-transit → out-for-delivery → delivered`) |

### Richardson Maturity Model
This API reaches **Level 2 (Resources + HTTP Verbs + Status Codes)** of the Richardson Maturity Model.
It models distinct resource URIs (`/api/v1/auth`, `/api/v1/hubs`, `/api/v1/parcels`) and uses proper HTTP methods (`GET`, `POST`, `PATCH`) with semantic status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), without HATEOAS hypermedia links (Level 3).

---

## 4. Measured Performance Evidence

### Lazy Loading Bundle Comparison (`npm run build` via `vite v6.4.6`)
| Build Configuration | Main JS Bundle | Main JS (Gzip) | Separate `AgentPanel` Chunk |
| --- | --- | --- | --- |
| Before (`AgentPanel` eager import) | `298.41 kB` (`dist/assets/index-uuf0aSZN.js`) | `94.07 kB` | None (bundled into main JS) |
| After (`React.lazy` + `Suspense`) | `297.99 kB` (`dist/assets/index-xixb9Vjo.js`) | `94.19 kB` | `1.73 kB` (`dist/assets/AgentPanel-DLpLsu3F.js`, gzip `0.72 kB`) |

### `GET /api/v1/hubs` Cache Response-Time Evidence (`node-cache`, 60s TTL)
| Request # | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
| --- | --- | --- |
| 1 | _record from Postman_ | _record from Postman_ |
| 2 | _record from Postman_ | _record from Postman_ |
| 3 | _record from Postman_ | _record from Postman_ |
| **Average** | **_avg ms_** | **_avg ms_** |

**Interpretation:** Cache `HIT` responses are significantly faster than `MISS` responses because `node-cache` serves the hub list directly from memory instead of performing a network round-trip and query against MongoDB.

---

## 5. Scaling Analysis (3 Instances Behind a Load Balancer)

With 3 backend instances behind a load balancer, in-memory `node-cache` causes **cache inconsistency**: each instance maintains an isolated local cache, so `PATCH /api/v1/hubs/:id` only invalidates the cache on the instance that handled the request while the other two serve stale data until TTL expiry. Similarly, an in-process `EventEmitter` only notifies listeners inside the same Node.js process, so background jobs are lost if that instance restarts and cannot be balanced across workers. To preserve **stateless service design**, replace `node-cache` with a shared distributed cache like **Redis**, and replace the in-process `EventEmitter` with an external message broker/queue such as **BullMQ (Redis)** or **RabbitMQ**.
