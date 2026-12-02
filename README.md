# Campus Loop

A MERN marketplace for buying and selling used items within a college. Members post listings, reserve items for 24 hours, arrange pickup through private messages, and settle payment offline.

## Run locally

Use Node.js 20 or newer, a running MongoDB instance, and an SMTP account with a verified sender.

From the project root:

1. Run `npm --prefix frontend ci` and `npm --prefix backend ci`.
2. Copy `backend/.env.example` to `backend/.env`. Configure MongoDB, SMTP, and `COLLEGE_EMAIL_DOMAINS` as a JSON object mapping exact college-issued email domains to college names. Generate `SESSION_SECRET` with `openssl rand -hex 32`.
3. Run `npm --prefix backend start` and `npm --prefix frontend run dev` in separate terminals. Open [the development site](http://127.0.0.1:5173). Use this exact hostname so the frontend origin matches `APP_ORIGIN`.

The default Vite proxy routes API requests to port 3001. If you change the API port, update the proxy target in `frontend/vite.config.js`.

## Project structure

- `frontend/src/pages` contains sign-in and marketplace screens. `components` contains listing UI, `assets` contains styles, and `utils` contains the API helper and listing categories.
- `backend/routes` maps endpoints to `controllers`. `middleware` handles request checks and errors, `models` defines MongoDB collections and indexes, `config` manages environment settings and connections, and `utils` contains shared helpers.

## How access works

The API accepts only exact configured domains and issues a session after the user proves control of the inbox with a single-use email code. Codes expire in 10 minutes and allow five guesses per issuance. Sessions expire after seven days. Listings and photos are scoped to the verified email domain. Only the seller and active reservation holder can read or send pickup messages.

Email verification establishes inbox access. If alumni retain email access or mailbox aliases are issued independently of membership, eligibility for current students needs a college directory, an enrollment roster, or campus SSO with an active-student claim. This version gives each verified member both buying and selling access. It does not collect year of study.

## Try the reservation flow

Sign in with a seller and two buyers from the same college in separate browser profiles. Post a listing, then attempt to reserve it from both buyers. Expect one success and one conflict. Use a fourth account from a second configured domain to check it cannot see the listing or fetch its photo or pickup messages. Cancel or complete the reservation as the seller and verify that the previous conversation is no longer accessible.

## Hosting

Run `npm --prefix frontend run build` to generate `frontend/dist`, then start Express with `npm --prefix backend start`. Express serves the built frontend. Set `NODE_ENV=production` and set `APP_ORIGIN` to the HTTPS address of the app. Host the Node server behind HTTPS with MongoDB and SMTP configured. Set `BIND_HOST` for your host and set `TRUST_PROXY_HOPS` only if a trusted reverse proxy is in front of the server and the hop count is known. The included IP rate limiter uses in-process storage, so use a shared rate-limit store before running multiple application replicas.
# ScrapCycle
