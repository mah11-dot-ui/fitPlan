# REST API v1

Base URL: `http://localhost:4000/api/v1` in local development. JSON success responses wrap results in `data`; catalog lists return `data.items` and `data.pagination`. Errors use `{ "error": { "code", "message", "details?" } }`.

## Public, read-only catalog

| Method | Path | Query options |
|---|---|---|
| GET | `/exercises` | `page`, `limit` (max 100), `search`, `sortBy`, `sortOrder`, `category`, `difficulty`, `muscleGroup` |
| GET | `/exercises/:id` | Published exercise by ObjectId |
| GET | `/exercises/slug/:slug` | Published exercise by slug |
| GET | `/workouts` | Common paging/search plus `goal`, `level`; only published public plans |
| GET | `/workouts/:id` or `/workouts/slug/:slug` | Published public plan with referenced exercise summary |
| GET | `/foods` | Common paging/search plus optional `verified=true|false` |
| GET | `/foods/:id` | Food entry by ObjectId |
| GET | `/trainers` | Common paging/search plus `specialty`; published profiles only |
| GET | `/trainers/:id` | Published trainer with public user fields |
| GET | `/health` | API/database readiness |

Sort fields are allow-listed per resource. Search uses MongoDB text indexes. Unknown fields in query strings are ignored; invalid known values return HTTP 400. IDs are checked before database access. Missing resources return HTTP 404.

## Running with MongoDB

1. Start a local MongoDB service or use a development cluster.
2. Copy `server/.env.example` to `server/.env` and set `MONGODB_URI`.
3. From the repository root run `npm run dev:server`.

The process connects to MongoDB before listening. The readiness endpoint returns HTTP 503 until Mongoose is connected. Mongoose index auto-creation is enabled outside production and disabled in production; deploy production indexes with a reviewed migration process.

## Frontend integration (Stage 7)

The Next.js client uses `NEXT_PUBLIC_API_BASE_URL` as the API origin (default `http://localhost:4000`). Catalog pages call the public read endpoints with server-supported search, filters, sorting, and pagination. Sign-in, sign-up, and sign-out use Better Auth at `/api/auth/*`; the member profile and admin user list call the protected endpoints above with credentialed requests.

The current client connects only to endpoints implemented by the server. Member workout logs, goal/progress tracking, meal plan writes, profile edits, payments, notifications, and admin mutations remain unavailable until their protected server workflows are implemented. The client shows these as unavailable instead of reporting unsaved demo data as persisted.
