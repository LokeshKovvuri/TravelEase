# TravelEase Atlas (TEA)

**Travel Easy Around** — a travel discovery, itinerary planning, and catalogue booking application.

[Live frontend](https://travelease-frontend-gqeb.onrender.com/) · [OpenAPI docs](https://travelease-q5d3.onrender.com/docs) · [Quality pipeline](docs/PIPELINES.md)

TEA is in active development. The application has a React frontend and a layered FastAPI backend backed by PostgreSQL. Booking records and inventory in TEA's database are not evidence of confirmed hotel or airline reservations with external providers.

## Feature and verification status

Status here distinguishes implementation, automated/manual verification, and production integration. Code review baseline: `252a2a6fc0f165e6be4923fec192f2438e8ba4f5` (24 December 2026 release).

| Feature | Implemented in code | Verification and live limitations |
| --- | --- | --- |
| Accounts and access | JWT registration/login, roles, profile, password changes, protected pages | Startup and admin-role regression tests; real production account flows not retested in this documentation review. |
| Hotels and rooms | Catalogue search/filter/details, room CRUD, date-based availability, admin-only inventory writes | Catalogue data comes from TEA's database, not external hotel inventory. |
| Hotel and flight bookings | Authenticated create/list/detail/update/cancel; ownership checks; hotel or flight inventory holds and price calculation | Service tests are part of the quality pipeline; not a verified external reservation or ticket issuance. |
| Payments | Local mock checkout (development only), Stripe Checkout integration, signed webhook, user payment history | Provider code exists; live Stripe configuration and real payment capture have not been verified. |
| PDF invoices | Authenticated booking invoice PDF, limited to the owner after confirmed booking and successful payment | Endpoint implemented; live invoice workflow not verified. |
| Reviews and wishlist | Review CRUD; authenticated wishlist add/list/remove | API implementations exist; full live user journeys not re-tested. |
| Trains, buses and cabs | Catalogue search/list/detail and admin inventory CRUD; user-facing provider handoffs | No verified live timetable, fare, seat or vehicle feed, and no in-app provider ticket purchase. |
| Explore map | GeoNames place search, OpenFreeMap vector basemap and coarse Natural Earth overview fallback, ordered itinerary stops, per-leg Google Maps directions links | Itinerary tests and five-width browser smoke were passed for PR #9 using isolated fixtures. Straight-line distances are approximations; no in-app road routing, ETA or live traffic. |
| AI trip planner | Authenticated trip-planning endpoint with local catalogue ranking; optional server-side Groq or OpenAI provider | Provider calls are optional; real live provider response not verified. Local fallback on missing configuration or provider failure. |
| Booking email | Booking-confirmation service with optional SMTP configuration | Production email delivery not verified. |

## Architecture

```mermaid
flowchart LR
    U[Browser] --> F[React + Vite UI]
    F --> A[FastAPI /api/v1]
    A --> S[Pydantic schemas and service layer]
    S --> R[SQLAlchemy repositories/models]
    R --> D[(PostgreSQL)]
    S -. optional configured checkout .-> P[Stripe]
    P -. signed webhook .-> A
    S -. optional configured email .-> E[SMTP]
    S -. optional configured AI .-> M[Groq or OpenAI]
    F -. map tiles .-> T[OpenFreeMap]
    F -. user-click directions/provider handoff .-> X[External travel provider]
```

Payment confirmation in Stripe mode: authenticated booking → pending inventory hold → server creates hosted checkout → signed Stripe webhook → payment/booking status update → owned invoice becomes available. The application must not treat a browser redirect alone as proof of payment. Unpaid holds expire; a booking with an external hotel or airline requires separate provider integration.

**Stack:** React, JavaScript, Vite, Material UI, React Router, Axios, Framer Motion, Leaflet/MapLibre; Python 3.12, FastAPI, Uvicorn, Pydantic, SQLAlchemy, PostgreSQL, Alembic, JWT; Docker Compose and GitHub Actions.

## Project structure

```text
TravelEase/
├── backend/
│   ├── alembic/                 # Database migration history
│   ├── app/
│   │   ├── api/v1/              # HTTP routers
│   │   ├── core/                # Configuration and security
│   │   ├── database/            # Database sessions
│   │   ├── models/              # SQLAlchemy data models
│   │   ├── schemas/             # Pydantic request/response contracts
│   │   ├── repositories/        # Database access
│   │   ├── services/            # Business logic and integrations
│   │   └── main.py              # FastAPI app and router registration
│   ├── tests/
│   ├── .env.example             # Non-secret local template
│   ├── alembic.ini
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── data/                # Itinerary and search data/helpers
│   │   ├── pages/
│   │   ├── routes/approutes.jsx
│   │   └── App.jsx
│   ├── tests/
│   ├── .env.example
│   └── package.json
├── docs/PIPELINES.md
├── compose.yaml
└── README.md
```

### Database and API overview

The core model relationships include User → Booking → Payment, Hotel → Room → Booking, Flight → Booking, and Hotel/User → Review or Wishlist. Train, bus and cab catalogue data have separate routers and models. Review the SQLAlchemy model definitions and Alembic history for exact columns, foreign keys, constraints and indexes; never edit production schema by changing a model alone.

All API paths below use the prefix `/api/v1`. See `/docs` for request and response schemas.

| Resource | Representative endpoints |
| --- | --- |
| Auth | `/auth/login` |
| Hotels | `GET /hotels/`, `GET /hotels/{hotel_id}` |
| Rooms | `GET /rooms/`, `GET /rooms/{room_id}/availability` |
| Bookings | `POST /bookings/`, `GET /bookings/`, `GET/PUT/DELETE /bookings/{booking_id}` |
| Payment | `POST /payments/`, `GET /payments/`, `GET /payments/{payment_id}`, `POST /payments/webhooks/stripe` |
| Invoice | `GET /invoices/booking/{booking_id}` |
| Reviews | `GET/POST /reviews/`, `GET/PUT/DELETE /reviews/{review_id}` |
| Wishlist | `GET/POST /wishlist/`, `DELETE /wishlist/{hotel_id}` |
| Profile | `GET/PUT /profile/`, `PUT /profile/change-password` |
| Travel catalogue | `/flights/search`, `/trains/search`, `/buses/search`, `/cabs/search` |
| Trip planner | `POST /ai/trip-plan` |

Public frontend routes: `/` (login), `/register`. Protected routes include `/home`, `/explore`, `/hotels`, `/hotels/:id`, `/hotels/:id/booking`, `/flights`, `/flights/results`, `/flights/:id/booking`, `/trains/*`, `/buses/*`, `/cabs/*`, `/offers/*`, `/ai-planner/*`, `/my-bookings`, `/booking-details/:bookingId`, `/payment/:bookingId`, `/booking-success`, `/dashboard`, `/wishlist`, `/profile`, and `/reviews`.

## Start locally (Windows PowerShell)

Install Docker Desktop with Compose, clone the repository, and open a terminal at the repository root:

```powershell
git clone https://github.com/LokeshKovvuri/TravelEase.git
cd TravelEase
Copy-Item backend/.env.example backend/.env
# Set a unique local SECRET_KEY in backend/.env before startup.
docker compose up --build -d
docker compose ps
Invoke-RestMethod http://localhost:8000/health
```

Open http://localhost:8080 and http://localhost:8000/docs. The backend container runs `alembic upgrade head` before Uvicorn starts. The PostgreSQL Docker volume persists across a normal `docker compose down`. Do not use `down -v` unless intentionally deleting development data.

### Manual backend and frontend development

Start a local PostgreSQL database, use Python 3.12 and a Node version compatible with the pinned Vite dependencies, then configure the two example files. Do not overwrite an existing environment containing working local settings.

```powershell
# From repository root, in terminal one
python -m venv .venv
Copy-Item backend/.env.example backend/.env
# Edit backend/.env for the local database URL and a unique secret.
cd backend
..\.venv\Scripts\python.exe -m pip install -r requirements.txt
..\.venv\Scripts\python.exe -m alembic upgrade head
..\.venv\Scripts\python.exe -m uvicorn app.main:app --reload
```

```powershell
# From repository root, in terminal two
Copy-Item frontend/.env.example frontend/.env
cd frontend
npm.cmd ci
npm.cmd run dev
```

Frontend: http://localhost:5173; backend: http://localhost:8000. Use the exact backend origin and `/api/v1` in `VITE_API_BASE_URL` and set `FRONTEND_URL`/ `CORS_ORIGINS` to the actual frontend origin.

## Configuration and production boundaries

See `backend/.env.example`, `frontend/.env.example` and `backend/app/core/config.py`. Never commit real credentials or expose provider keys in the frontend.

- Database: `DATABASE_URL`, `SECRET_KEY`, JWT settings.
- Browser access: `FRONTEND_URL`, `CORS_ORIGINS`.
- Local payment testing: `PAYMENT_PROVIDER=mock` requires debug mode or `ALLOW_MOCK_PAYMENTS=true`. Never enable mock payment success in production.
- Stripe production setup requires `PAYMENT_PROVIDER=stripe`, `ALLOW_MOCK_PAYMENTS=false`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, and a configured HTTPS webhook at `/api/v1/payments/webhooks/stripe`. The payment hold must be at least 30 minutes in Stripe mode. The provider and merchant account must be separately enabled and verified before accepting real payments.
- Optional SMTP configuration belongs on the backend; don't claim emails are delivered until that integration is tested.
- Optional AI: `GROQ_API_KEY` / `GROQ_MODEL` or `OPENAI_API_KEY` / `OPENAI_MODEL`. Groq takes precedence when configured; without a key the planner ranks the local catalogue. Provider costs and privacy constraints must be reviewed before enabling a paid integration.

## Maps, data and itinerary

The Explore view supports ordered stops (maximum 12), search by place name, markers, and a dashed straight-line connection. Its geographic distances are estimates, not routed distances. User-click Google Maps links open per-leg driving, transit, walking or cycling directions; TEA does not fetch or guarantee live directions, traffic or transport availability. Itinerary state is page-local.

Place search incorporates GeoNames (CC BY 4.0); OpenFreeMap is the vector basemap and Natural Earth is the coarse geographic fallback. Preserve visible map attribution. The fallback is an overview, not a street map. External travel links open providers to check their own availability and terms.

## Test and release checklist

```powershell
# From repository root
cd backend
..\.venv\Scripts\python.exe -m compileall -q app
..\.venv\Scripts\python.exe -m alembic heads
..\.venv\Scripts\python.exe -m unittest discover -s tests -v
cd ../frontend
npm.cmd run lint
npm.cmd run test:providers
npm.cmd run build
```

Evidence at the reviewed code baseline:
- [Verify TravelEase — 24 December main workflow](https://github.com/LokeshKovvuri/TravelEase/actions/runs/51532948256) completed successfully; see the [pipeline guide](docs/PIPELINES.md) for compilation, tests, lint/build, migration graph and Compose validation.
- `backend/tests/test_application_startup.py` verifies clean app import/health and admin-role rejection.
- `frontend/tests/itinerary.test.js` verifies geographic distance, stop limits, order, malformed stops and valid directions URLs.
- `frontend/tests/map_itinerary_smoke.py` exercises 320, 390, 768, 1024 and 1440px layouts with mocked API/login and blocked external map tiles. To run manually, start Vite preview on port 4185, install Playwright in a test environment, set `TEA_CHROMIUM_PATH` to the test Chromium executable, then run the script from the frontend directory.

Before a release: review the diff, run these checks, verify migrations against an isolated database, test responsive user journeys and auth failures, back up production data before migration, and check deployed frontend and API health. Confirm actual external integrations separately; passing CI alone is not evidence of payment, email, or provider availability. Retain the last known-good deploy for rollback and review migration compatibility before reverting app code.

## Remaining production work

- Verify merchant Stripe checkout/webhook and SMTP delivery in appropriate test environments before activation.
- Connect authorized transport and hotel-provider inventory only when rights, data freshness, costs and live behavior are verified.
- Expand automated browser coverage for booking/payment/invoice and profile workflows with disposable test data.
- Review operational monitoring, security, migration/restore procedures, and production readiness.

## Author

Lokesh Kovvuri — DevOps Engineer | Backend Developer | Cloud Engineer

[GitHub profile](https://github.com/LokeshKovvuri)

**License:** License and contribution guidelines remain to be finalized before a production release.
