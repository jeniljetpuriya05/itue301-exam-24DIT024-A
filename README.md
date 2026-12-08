# SwiftParcel — Regional Courier & Parcel Tracking Platform

Clean, modular full-stack workspace structured for evaluation.

## Project Folder Structure

```text
24DIT024-AWDF EXAM/
├── frontend/                   # React (Vite) Frontend Application (Tasks 1 & 2)
│   ├── .env                    # VITE_API_URL=http://localhost:5000
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── src/
│       ├── components/         # Reusable presentational & guard components
│       │   ├── NavBar.jsx          # Uses react-router-dom <Link> (no full-page reload)
│       │   ├── ParcelCard.jsx      # Presentational parcel card with status pills & onCancel
│       │   └── ProtectedRoute.jsx  # Redirects no-token to / and non-agent to /my-parcels
│       ├── context/            # Global React Context state
│       │   ├── AuthContext.jsx     # Holds { customer, token, role } + login() & logout()
│       │   └── ParcelContext.jsx   # Shared local parcel state helper
│       ├── pages/              # Route-level pages
│       │   ├── LoginPage.jsx       # / (POST /api/v1/auth/login + quick demo fallback)
│       │   ├── BookParcelPage.jsx  # /book (POST /api/v1/parcels + derived live charge)
│       │   ├── MyParcelsPage.jsx   # /my-parcels (GET /api/v1/parcels/my, PATCH cancel, filter)
│       │   └── AgentPanel.jsx      # /agent (React.lazy + Suspense, role="agent")
│       ├── styles/
│       │   └── app.css             # External light-theme component & page stylesheet
│       ├── utils/
│       │   ├── api.js              # Fetch wrapper reading import.meta.env.VITE_API_URL
│       │   ├── mockData.js         # Seed hubs, cities, demo users
│       │   └── pricing.js          # Charge formula: ₹50 + ₹20*kg (×1.5 express, rounded)
│       ├── App.jsx             # Routes & Suspense fallback ("Loading agent tools…")
│       ├── main.jsx            # React root mount
│       └── index.css           # Light theme design tokens & base layout
└── README.md
```

## Task 2: Lazy Loading & Bundle Performance Evidence

Measured using `npm run build` (`vite v6.4.6`) in `frontend/`:

| Build Configuration | Main JS Bundle | Main JS (Gzip) | Separate `AgentPanel` Chunk |
| --- | --- | --- | --- |
| Before (`AgentPanel` eager import) | `298.41 kB` (`dist/assets/index-uuf0aSZN.js`) | `94.07 kB` | None (bundled into main JS) |
| After (`React.lazy` + `Suspense`) | `297.99 kB` (`dist/assets/index-xixb9Vjo.js`) | `94.19 kB` | `1.73 kB` (`dist/assets/AgentPanel-DLpLsu3F.js`, gzip `0.72 kB`) |

### Verification Checklist for Evaluation
1. **Build output screenshot**: Run `cd frontend && npm run build` — `dist/assets/AgentPanel-*.js` is emitted as an independent chunk.
2. **DevTools Network tab (Slow 3G)**: Open `http://localhost:5173/`, sign in as **Delivery Agent**, open Chrome DevTools → **Network** → throttle to **Slow 3G**, and navigate to `/agent` to observe `AgentPanel-*.js` downloading only when `/agent` is opened.

---

## Task 3: Express REST API, Middleware Pipeline & Richardson Maturity Model

### Backend Folder Structure (`backend/`)
- `src/config/db.js` — MongoDB connection via Mongoose
- `src/models/` — `Customer.js`, `Hub.js`, `Parcel.js` with schema-level validation (`required`, `unique`, `enum`, `min`/`max`, `match`)
- `src/middleware/` — `requestLogger.js`, `authGuard.js`, `authorize.js`, `validateParcel.js`, `errorHandler.js`
- `src/controllers/` — `authController.js`, `hubController.js`, `parcelController.js`
- `src/routes/` — `authRoutes.js`, `hubRoutes.js`, `parcelRoutes.js`
- `src/app.js` & `src/server.js` — Pipeline order: `requestLogger` → `cors` → `express.json()` → `/api/v1/*` routers → `notFoundHandler` (404) → `globalErrorHandler`

### Richardson Maturity Model
This API reaches **Level 2 (Resources + HTTP Verbs + Status Codes)** of the Richardson Maturity Model.
It models distinct resource URIs (`/api/v1/auth`, `/api/v1/hubs`, `/api/v1/parcels`) and uses proper HTTP methods (`GET`, `POST`, `PATCH`) with semantic status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), without HATEOAS hypermedia links (Level 3).

