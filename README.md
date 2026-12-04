# Shipping Rate Portal

A full-stack web app for comparing international courier rates (DHL, FedEx, UPS), saving quotes to a history, and managing rate cards through an admin dashboard.

## Features

- **Rate comparison:** pick a destination, enter one or more boxes, and compare every service from cheapest to most expensive, with a breakdown of how each price was worked out.
- **Quote history:** save a quote with a reference and print it or export it as a PDF.
- **Admin dashboard:** charts for quote volume, spend, top destinations and carrier share.
- **Rate card management:** upload a new rate card, preview the changes, keep every version and switch back to an earlier one.
- **Accounts and roles:** staff and admin roles, JWT authentication, login lockout and an activity log.

## Tech stack

| Part | Technology |
| --- | --- |
| Backend | FastAPI, SQLAlchemy, pandas, PyJWT |
| Database | SQLite (local), PostgreSQL (production) |
| Frontend | React, TypeScript, Tailwind CSS, Vite, Recharts |
| Hosting | Vercel or Docker Compose |

## Run with Docker

```bash
cp env.example .env        # then set SECRET_KEY and ADMIN_PASSWORD
docker compose up --build
```

Open http://localhost and sign in with the admin account from `.env` (`admin` / `admin123` if there is no `.env`). On first start the app loads a sample rate card with made-up prices ([backend/sample](backend/sample)), so you can compare rates straight away. Accounts and quote history are kept in `backend/data/`.

To let visitors try the app without an account, set `DEMO_MODE=true` in `.env` (or in your host's environment variables). The landing and sign-in pages then show a **Try the demo** button that signs in to a staff account called `demo`.

## Deploy

See [DEPLOYMENT.md](DEPLOYMENT.md) to put the portal online with Vercel and a free PostgreSQL database.

## How prices are calculated

Each box is charged at whichever is greater, its actual weight or its volumetric weight (CBM × 200). The service's price for the total chargeable weight comes from its weight-break table, or from its per-kg rate for heavier shipments. The carrier's fuel surcharge is then added on top.
