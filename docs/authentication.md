# Stage 6: authentication and authorization

## Auth endpoints

Better Auth is mounted in Express at `/api/auth/*`. It owns signup, signin, signout, session, verification, account, and session-store handling. Common email/password endpoints include:

- `POST /api/auth/sign-up/email`
- `POST /api/auth/sign-in/email`
- `POST /api/auth/sign-out`
- `GET /api/auth/get-session`

Better Auth validates request payloads. It is mounted before Express body parsers so the raw auth request body remains available.

## Protected API examples

- `GET /api/v1/users/me` requires a valid session and returns only the signed-in member's profile.
- `GET /api/v1/admin/users?page=1&limit=20` requires the `admin` role.
- `requireAuth(auth)` resolves the session from the incoming headers; `requireRole(...)` enforces the server-owned role. A missing session produces 401; a signed-in user without the required role receives 403.

The catalog endpoints remain public and read-only. User-owned workout logs, goals, progress, meals, and other writes should use `requireAuth` and scope database filters to `session.user.id` translated through `authUserId`. Never accept a user ID from the request as the ownership authority.

## Roles and profile synchronization

Better Auth stores the authoritative role on its auth user record. Roles are `member`, `trainer`, and `admin`; new accounts receive `member`. The role field is marked `input: false` so signup and profile updates cannot self-assign privileges. Better Auth user lifecycle hooks mirror identity and role into the separate Mongoose `users` profile collection through `authUserId`.

Do not promote accounts through signup payloads. Until a dedicated protected admin role-management flow is built, bootstrap the first admin through an operator-controlled database procedure, updating the Better Auth user record and corresponding profile together. Review identity and audit the operation.

## Local configuration

Copy `server/.env.example` to `server/.env`, then configure:

- `MONGODB_URI`: local or hosted MongoDB connection.
- `BETTER_AUTH_URL`: API origin, for example `http://localhost:4000`.
- `BETTER_AUTH_SECRET`: a cryptographically random value of at least 32 characters. Keep it private.
- `CLIENT_ORIGIN`: exact frontend origin; it is used for CORS and Better Auth trusted-origin checks.

### Google reCAPTCHA v2/v3

The auth form can use either Google reCAPTCHA v2 checkbox or v3 score verification. The two versions use distinct key pairs, so select one mode consistently in both apps:

- Server: set `RECAPTCHA_VERSION=v2` with `RECAPTCHA_V2_SECRET_KEY`, or `RECAPTCHA_VERSION=v3` with `RECAPTCHA_V3_SECRET_KEY`.
- Client: set `NEXT_PUBLIC_RECAPTCHA_VERSION` to the same value and provide the matching public `NEXT_PUBLIC_RECAPTCHA_V2_SITE_KEY` or `NEXT_PUBLIC_RECAPTCHA_V3_SITE_KEY`.
- Set `RECAPTCHA_ALLOWED_HOSTNAMES` to a comma-separated list of exact hostnames allowed by the key. Local development uses `localhost,127.0.0.1` by default.

The Better Auth CAPTCHA plugin verifies the token server-side on email signup and signin. For v3, it also requires action `auth` and applies a minimum score of `0.5`. Keep secret keys only in `server/.env` or the server deployment's secret environment; only site keys belong in the `NEXT_PUBLIC_` client environment. The selected mode defaults to `disabled` so local development remains usable before key registration. Enable one mode before relying on CAPTCHA protection. Google tokens expire quickly and are single-use, so the client requests a v3 token at submit time and refreshes the v2 checkbox after a failed auth request.

For localhost keys, register the `localhost` hostname in Google's reCAPTCHA console. Add each actual production hostname after the FitLife frontend is deployed; do not reuse a hostname belonging to another Vercel project.

Generate a local secret with Node: `node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"`. Do not commit `.env` files.

Session cookies are HTTP-only and SameSite Lax by default; secure cookies are enabled in production. CORS allows credentials only from the configured client origin. Better Auth performs origin and CSRF checks for its own endpoints. If client and API are deployed on separate sites, review the cookie SameSite/domain policy and CSRF behavior for that topology before launch.

## Production prerequisites

Email/password signup is enabled for local development. Email verification is currently disabled because no outbound email provider is configured. Before public production signup, add a verified email delivery provider, enable Better Auth email verification, set trusted production origins only, configure HTTPS, and use a strong unique secret. Admin assignment and account recovery also require operational policy before launch.

The MongoDB adapter is initialized from the already connected Mongoose MongoDB database. It uses Better Auth's own collections for auth data; the application profile remains in Mongoose. This local standalone configuration does not enable transactions. Use a replica set or sharded MongoDB deployment if multi-document transactional flows are needed.
