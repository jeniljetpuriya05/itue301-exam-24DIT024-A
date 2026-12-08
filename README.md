# SwiftParcel — Regional Courier & Parcel Tracking Platform

Clean, modular full-stack workspace structured for evaluation.

## Project Folder Structure

```text
24DIT024-AWDF EXAM/
├── frontend/                   # React (Vite) Frontend Application (Task 1)
│   ├── index.html
│   ├── package.json
│   └── src/
│       ├── components/         # Reusable presentational & guard components
│       │   ├── NavBar.jsx          # Uses react-router-dom <Link> (no full-page reload)
│       │   ├── ParcelCard.jsx      # Presentational parcel card with status pills & onCancel
│       │   └── ProtectedRoute.jsx  # Token & role-based route guard
│       ├── context/            # Global React Context state
│       │   ├── AuthContext.jsx     # Holds { customer, token, role } + login() & logout()
│       │   └── ParcelContext.jsx   # Parcel list state & booking/cancel helpers
│       ├── pages/              # Route-level pages
│       │   ├── LoginPage.jsx       # /
│       │   ├── BookParcelPage.jsx  # /book (protected, derived live charge calculation)
│       │   ├── MyParcelsPage.jsx   # /my-parcels (protected, search & status filters)
│       │   └── AgentPanel.jsx      # /agent (React.lazy + Suspense, role="agent")
│       ├── utils/
│       │   ├── mockData.js         # Seed hubs, cities, sample parcels, demo users
│       │   └── pricing.js          # Charge formula: ₹50 + ₹20*kg (×1.5 express, rounded)
│       ├── App.jsx             # Routes & Suspense boundary
│       ├── main.jsx            # React root mount
│       └── index.css           # Light daylight theme & responsive layout
└── README.md
```

## Task 1 Verification

Run inside `frontend/`:

```bash
npm install
npm run dev
npm run build
```

`npm run build` outputs a separate JS chunk for `AgentPanel` (`React.lazy` + `Suspense`).
