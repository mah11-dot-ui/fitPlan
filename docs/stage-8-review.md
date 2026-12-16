# Stage 8: verification and security review

## Verification run

- Client TypeScript check: passed (`npm run typecheck:client`).
- Client production build: passed (`npm run build:client`).
- Server TypeScript check: failed; see backend blockers below.
- Production dependency audit: passed (`npm audit --omit=dev --audit-level=high`, zero reported vulnerabilities).
- Full dependency audit: reports five vulnerabilities (two high, three moderate), confined to the shadcn CLI development dependency tree (`ts-morph`/`minimatch` and nested Zod 3). The current audit recommendation requires a major shadcn CLI upgrade. Review the CLI upgrade or a narrowly scoped npm override before changing the lockfile; do not apply `npm audit fix --force` without checking compatibility.

## Backend blockers for the backend owner

1. **TypeScript does not accept the Better Auth role field definition.** `server/src/auth/auth.ts` supplies a readonly tuple as the field `type`. Better Auth's custom field type expects a scalar field type. Configure it as a string custom field with `input: false` and the member default, and keep role assignment constrained to trusted server-side workflows. Then confirm the inferred session user exposes `role`.
2. **The session role is missing from the inferred type.** `server/src/auth/middleware.ts` reads `session.user.role`, but the declared session user currently has no such field. Fix the additional-field typing first; keep the runtime allow-list check for `member`, `trainer`, and `admin` before authorizing.
3. **Mongoose 9 no longer exports the imported `FilterQuery` type.** `server/src/services/catalog.ts` and `server/src/services/pagination.ts` fail to resolve it. Replace the stale type imports with types supported by the installed Mongoose version, or simplify the filter annotations and let each model's query methods infer their filter types.
4. **Food verification filter is semantically incorrect.** `verified=false` passes validation, but the service's truthy check builds an empty filter and returns all foods. Use an explicit `verified === true` / `verified === false` branch. The client hides the unverified option until that API behavior is fixed.
5. **One admin route contains database access.** `server/src/routes/admin.ts` performs Mongoose reads inside the route callback. Move query/pagination logic into an admin service and keep the route/controller responsible for HTTP input/output, consistent with the project MVC rule.

After the server typecheck passes, add automated tests for unauthenticated/forbidden admin requests, pagination boundaries, catalog query validation, and food verification semantics. The server package currently has no test script, so its authorization and data filtering behavior has not been exercised automatically.
