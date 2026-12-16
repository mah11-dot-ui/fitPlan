# FitLife architecture and setup decisions

## Applications

`client/` is the Next.js App Router application. `server/` is the Express REST API. They are separate npm workspaces so each application has its own dependencies, scripts, and environment file while sharing one repository.

The client uses mock fixtures during the UI stage. The API client will be the boundary for replacing those fixtures with REST calls; UI components will not query MongoDB or embed server implementation details.

## Roles

- Guest: public content and program discovery.
- Member: personal training, nutrition, goals, progress, profile, and notifications.
- Trainer: public profile; client-management scope can be added when approved.
- Admin: protected platform management and analytics.

Authorization is enforced in Express for every protected operation. Client-side route and control visibility is presentation only.

## REST conventions

API prefix: `/api/v1`. Resource routes use consistent pagination, filtering, sorting, and validation where applicable. Controllers handle HTTP translation; services own business rules and coordinate data access; Mongoose models own document schemas, indexes, and timestamps. Route handlers do not contain database queries.

## Authentication boundary

Better Auth will be owned by Express and mounted at `/api/auth/*`; Next.js will use Better Auth's client library configured to call the API origin. This avoids duplicating the auth handler in Next.js. Better Auth's Express adapter requires ESM. The handler must be registered before body parsers. CORS will allow the configured frontend origin and credentials; cookie domain, secure, same-site, and CSRF details are deployment-dependent and will be finalized when auth is implemented.

## Core data domains

- User: roles and account profile.
- Exercise, Workout, WorkoutLog: catalog, plans, and completed sessions.
- Food, MealPlan: food data and member nutrition plans.
- Goal, Progress: member targets and measurements.
- Trainer, Review: trainer profile and member feedback.
- Membership, Payment: subscription state and external payment-provider references. Do not store raw card data.
- Notification: user-facing delivery and read state.

Detailed fields, indexes, and references are deferred to the database design stage.

## Stages

1. Planning and architecture.
2. Project setup and dependencies.
3. Frontend UI with realistic mock data.
4. Mongoose schema and index design.
5. Express APIs.
6. Better Auth and role authorization.
7. Client/API integration.
8. Security review and verification.
9. Deployment preparation and documentation.

## Setup choices

- npm workspaces: one install/lockfile for the monorepo, independent app scripts and packages.
- TypeScript in both apps for shared maintainability and validation types.
- Tailwind CSS 4 is installed with Next.js's Turbopack integration.
- shadcn/ui is a component workflow (CLI plus source components), not a runtime component package; initialize it when the first reusable UI components are built.
