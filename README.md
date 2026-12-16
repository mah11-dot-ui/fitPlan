# FitLife

FitLife is organized as two independent applications in one npm workspace:

- `client/`: Next.js App Router frontend.
- `server/`: Express REST API and MongoDB/Mongoose backend.

## Requirements

- Node.js 22.12 or newer (Node.js 24 LTS is recommended).
- npm 10 or newer.
- MongoDB for API persistence when the database stage is implemented.

## Setup

From the repository root, install dependencies with `npm install`.

Copy `client/.env.example` to `client/.env.local` and `server/.env.example` to `server/.env`, then provide local values. Never commit actual `.env` files.

Run the applications in separate terminals:

```bash
npm run dev:client
npm run dev:server
```

The client runs on `http://localhost:3000`; the API defaults to `http://localhost:4000`.

## Architecture notes

The client calls the versioned Express API (`/api/v1`). It does not connect to MongoDB. The server owns validation, authorization, business rules, and Mongoose persistence.

Better Auth is planned to run in Express and expose `/api/auth/*`. Its handler must be mounted before Express body-parsing middleware. Cross-origin requests must use an explicit client origin with credentials enabled; cookie and CSRF settings will be finalized with the authentication implementation and deployment topology.

## Development stages

See `docs/architecture.md` for the approved architecture and staged implementation plan. The client is developed with realistic mock fixtures first, then migrated to the Express API.
