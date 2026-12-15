# Shawty — URL Shortener with Analytics

A full-stack URL shortening platform built with the MERN stack. Shorten links, track clicks in real-time, manage your links with a dashboard, and get detailed analytics with traffic sources and device breakdown.

---

## Live Demo

**Frontend:** https://shawty-frontend.vercel.app

**Backend API:** https://shawty-backend.onrender.com/api/health

> Demo credentials: `user@example.com` / `password123`
>
> **Note:** Backend is on Render free tier — first request may take ~30 seconds to wake up.

---

## Features

### Core
- **URL Shortening** — Paste any long URL and get a clean short link instantly
- **Custom Alias** — Choose your own short code (e.g. `/my-brand`)
- **Duplicate Detection** — Warns if you've already shortened a URL, shows existing link
- **Tags** — Organize links with comma-separated tags (searchable)
- **Expiration Dates** — Set links to expire at a specific date/time (+24h, +7d, +30d presets)
- **Click Limits** — Cap the max number of redirects before a link becomes inactive
- **Password Protection** — Lock links behind a passcode with a styled unlock page
- **Pause / Resume** — Temporarily disable any link without deleting it
- **QR Code Generator** — Generate and download a QR code for any link
- **Copy to Clipboard** — One-click copy with toast feedback

### Analytics
- **Real-time Click Tracking** — Every redirect logged with timestamp, referer, device, IP
- **7-Day Click Chart** — Bar chart of daily click volume (rolling week)
- **Traffic Sources** — Categorized referrers: Twitter/X, GitHub, LinkedIn, Slack, Newsletter, Organic Search, Direct, Web Referral
- **Device Breakdown** — Mobile / Desktop / Tablet split from User-Agent
- **Week-over-Week Growth** — Percentage change vs previous 7 days
- **Overview Dashboard** — Aggregate stats across all your links
- **Per-URL Analytics** — Drill down into any single link

### Dashboard
- **Status Filters** — ALL / ACTIVE / PAUSED / EXPIRED tabs with live counts
- **Search** — Searches URL text, short code, and tags simultaneously
- **Inline Actions** — Copy, Open, QR, Pause/Resume, Edit, Analytics, Delete

### Notifications
- **Click Milestone Emails** — Get notified at 100, 500, 1K, 5K, 10K, 50K, 100K clicks (via Nodemailer, optional)

### UI/UX
- **Dark / Light Theme** — Toggle persisted in `localStorage`
- **Fully Responsive** — Mobile-first with hamburger menu
- **Offline Mode** — Frontend works with local fallback store when backend is unreachable
- **Protected Routes** — Auth-gated pages redirect to login

---

## Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js |
| Backend | Express.js v5 |
| Database | MongoDB + Mongoose v9 |
| Authentication | JWT (jsonwebtoken) + bcryptjs |
| Frontend | React v19 |
| Build Tool | Vite v7 |
| Routing | React Router DOM v7 |
| HTTP Client | Axios |
| Charts | Recharts |
| Icons | Lucide React |
| QR Codes | qrcode |
| Emails | Nodemailer (optional) |

---

## Project Structure

```
Shawty/
├── backend/
│   ├── server.js                  # Entry point
│   ├── .env.example               # Environment variable template
│   └── src/
│       ├── app.js                 # Express setup, routes, middleware
│       ├── config/db.js           # MongoDB connection
│       ├── models/
│       │   ├── User.js            # User schema
│       │   ├── Url.js             # URL schema (tags, maxClicks, password...)
│       │   └── Click.js           # Analytics click schema
│       ├── controllers/
│       │   ├── authController.js
│       │   ├── urlController.js
│       │   ├── analyticsController.js
│       │   └── redirectController.js
│       ├── middleware/
│       │   ├── authMiddleware.js  # JWT protect / optionalAuth
│       │   └── errorMiddleware.js
│       ├── services/
│       │   └── inMemoryStore.js   # Fallback store (no DB needed in dev)
│       └── utils/
│           ├── generateCode.js    # crypto.randomBytes short codes
│           ├── sanitizeUrl.js     # URL validation + https normalization
│           └── emailService.js    # Milestone email notifications
└── frontend/
    └── src/
        ├── App.jsx
        ├── context/
        │   ├── AuthContext.jsx
        │   └── ThemeContext.jsx
        ├── services/api.js        # All API calls + offline fallback
        ├── pages/
        │   ├── Home/
        │   ├── MyUrls/
        │   ├── Analytics/
        │   ├── Login/
        │   └── Signup/
        └── components/
            ├── url/               # URLInput, UrlTable, UrlRow, EditUrlModal
            ├── analytics/         # ClickChart, SourceList, AnalyticsCard
            ├── common/            # Button, Modal, QrCodeModal, CopyButton
            └── layout/            # Navbar, Footer, PageContainer
```

---

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB (local or Atlas) — *optional, app works without it*
- npm

### 1. Clone the repository

```bash
git clone https://github.com/tanishxchauhan/Shawty-.git
cd Shawty-
```

### 2. Backend setup

```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env`:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/shawty
JWT_SECRET=your_super_secret_key_here
BASE_URL=http://localhost:5000

# Optional: SMTP for milestone email notifications
SMTP_HOST=
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=
SMTP_PASS=
SMTP_FROM=
```

```bash
npm run dev
```

Backend runs on `http://localhost:5000`

### 3. Frontend setup

```bash
cd ../frontend
npm install
npm run dev
```

Frontend runs on `http://localhost:5173`

### 4. Open the app

Navigate to `http://localhost:5173`

> **No MongoDB?** No problem — the app automatically falls back to an in-memory store with pre-seeded demo data. Use `user@example.com` / `password123` to log in.

---

## API Reference

### Auth

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/signup` | Public | Register a new user |
| POST | `/api/auth/login` | Public | Login and get JWT token |
| GET | `/api/auth/me` | Bearer | Get current user profile |

### URLs

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/urls` | Optional | Shorten a URL |
| GET | `/api/urls` | Bearer | Get all my URLs |
| PUT | `/api/urls/:id` | Bearer | Update URL settings |
| PATCH | `/api/urls/:id/toggle` | Bearer | Pause or resume |
| DELETE | `/api/urls/:id` | Bearer | Delete URL and analytics |

### Analytics

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/analytics/overview` | Bearer | Aggregate stats for all links |
| GET | `/api/analytics/:id` | Optional | Stats for a single link |

### Redirect Engine

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/:shortCode` | Redirect to original URL |
| POST | `/:shortCode/unlock` | Unlock a password-protected link |
| GET | `/api/health` | Server health check |

#### Example — Shorten a URL

```bash
curl -X POST http://localhost:5000/api/urls \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <your_token>" \
  -d '{
    "originalUrl": "https://example.com/very-long-path",
    "customCode": "my-link",
    "expiresAt": "2025-12-31T00:00:00Z",
    "maxClicks": 500,
    "tags": ["marketing", "promo"]
  }'
```

---

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `PORT` | No (default: 5000) | Backend server port |
| `MONGO_URI` | No | MongoDB connection string |
| `JWT_SECRET` | Yes | Secret for signing JWT tokens |
| `BASE_URL` | No | Base URL for generated short links |
| `SMTP_HOST` | No | SMTP server for milestone emails |
| `SMTP_PORT` | No | SMTP port (default: 587) |
| `SMTP_USER` | No | SMTP username/email |
| `SMTP_PASS` | No | SMTP password |
| `SMTP_FROM` | No | Sender name/email |

---

## Scripts

### Backend

```bash
npm run dev      # Development with nodemon
npm start        # Production
npm test         # Run API test script
```

### Frontend

```bash
npm run dev      # Development server (Vite)
npm run build    # Production build
npm run preview  # Preview production build
npm run lint     # ESLint check
```

---

## How It Works

### Short Code Generation
Uses Node.js `crypto.randomBytes()` — cryptographically secure, not `Math.random()` — to generate 6-character alphanumeric codes from a 62-character alphabet.

### Redirect Logic
Every `GET /:shortCode` runs 4 checks before redirecting:
1. Is the link active (not paused)?
2. Has the expiry date passed?
3. Has the click limit been reached?
4. Is the link password-protected?

If all checks pass, the server issues a `302 redirect`, logs the click asynchronously (non-blocking), and checks for milestone notifications.

### Dual-Mode Architecture
Controllers check `mongoose.connection.readyState === 1`. If MongoDB is connected, they use the database. Otherwise, they transparently fall back to an in-memory store — no code change needed.

---

## Screenshots

> Add screenshots here after deploying or running locally.

---

## Author

**Tanish Chauhan**
- GitHub: [@tanishxchauhan](https://github.com/tanishxchauhan)

---

## License

MIT License — feel free to use this project for learning or as a base for your own URL shortener.
