# Deploy TravelEase Atlas (TEA)

The frontend and backend are separate Render services. Keep credentials in
Render's Environment settings, not a committed `.env` file.

| Component | Root directory | Build | Start / publish |
| --- | --- | --- | --- |
| FastAPI web service | `backend` | `pip install -r requirements.txt` | `uvicorn app.main:app --host 0.0.0.0 --port $PORT` |
| React static site | `frontend` | `npm ci && npm run build` | `dist` |

Use Node.js 22 (CI uses Node 22). Configure the static site's
`VITE_API_BASE_URL` to the HTTPS backend API base URL ending in `/api/v1`.
Create a Rewrite rule from `/*` to `/index.html` for React Router.

Configure the backend with `DATABASE_URL` (PostgreSQL, with TLS for an external
database), a strong random `SECRET_KEY`, and `FRONTEND_URL` and `CORS_ORIGINS`
set to the actual HTTPS frontend origin. Do not enable mock payments on a
public deployment. Real payments and transactional email need separate secure
provider configuration.

Run `alembic upgrade head` using a migration-authorized database connection
before serving traffic against a new database. The current expected revision
is `c47e2bd1a9d0`. On the existing TravelEase deployment the migrations were
applied and verified; do not recreate or overwrite that database. Keep the
runtime DB role limited to the application tables. Verify `/health` and the
catalogue APIs after deployment. A healthy response alone does not prove
that database-backed APIs work.

The existing Render static service uses a temporary build-time correction for
case-sensitive import paths. After these source changes are committed and CI
passes, change its build command to `npm ci && npm run build`, then enable
normal auto-deploy if desired. The temporary correction is not needed with
this revision.

## External reservation links

The flights, trains, buses, cabs, and Offers pages include independent public
booking links. Selecting one opens a confirmation dialog before leaving TEA.
Only a fixed HTTPS provider URL opens in a new tab; no TEA user, trip, payment,
or authentication data is included. External reservations are completed and
managed by the selected provider, not by TEA. No paid referral or partnership
is implied. Do not add referral tracking or commission claims until a real
affiliate agreement and the required disclosure are in place.

Run `npm run test:providers` to verify category coverage, unique provider IDs,
and safe public link destinations.
