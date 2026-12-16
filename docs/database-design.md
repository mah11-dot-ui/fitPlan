# Database design

The `server/src/models/index.ts` module defines the initial 13 Mongoose collections. All models use timestamps and explicit schema-level indexes. References use MongoDB `ObjectId` values and Mongoose `ref` names. Embedded arrays are used where the data is a value-object snapshot (workout prescription, meal item, completed set) rather than an independently managed resource.

| Collection | Main relationships and access patterns |
|---|---|
| User | Unique auth subject and email; roles and profile fields. |
| Exercise | Published catalog, searchable by name, category, difficulty, muscle groups. |
| Workout | Optional member owner and trainer; ordered references to exercises. |
| WorkoutLog | Member-owned history with a title and performed exercise snapshots. |
| MealPlan | Member-owned dated plan with food references and serving counts. |
| Food | Normalized names, serving metadata, nutrition values, source and verification. |
| Progress | Member-owned dated measurements; private by default. |
| Goal | Member-owned target, progress, due date, and lifecycle status. |
| Trainer | One profile per user; published directory and rating index. |
| Review | Unique reviewer per trainer; moderation state. |
| Membership | Member plan snapshot and provider subscription reference. |
| Payment | Member and optional membership, minor-unit amount and provider reference only. |
| Notification | Member inbox, unread query index, optional TTL expiration. |

## Design decisions

- The app `User` profile uses its own `users` collection and a unique `authUserId` string. Better Auth owns its auth records (`user`, `session`, `account`, and `verification` collections); Stage 6 must map the Better Auth user ID to `authUserId` and avoid writing credentials or session state through Mongoose.
- `Payment.amountMinor` is an integer in the currency's minor unit. Card numbers and other payment credentials are never stored. Provider IDs are unique when present.
- Workout completion stores names and performed values as snapshots so historical logs remain understandable when a catalog item changes.
- Measurements and nutrition are personal data. APIs should scope reads and writes to the authenticated user, with explicit admin/trainer access rules designed later.
- Mongoose validation is not a substitute for request validation. Stage 5 should validate request bodies with Zod, enforce authorization, handle duplicate-key errors, and use transactions only where MongoDB is configured as a replica set or sharded cluster.
- Index declarations belong in schemas. Production startup should disable automatic index builds and deploy reviewed indexes separately; development may build them automatically.
- A notification TTL index deletes expired notifications asynchronously; set `expiresAt` only when expiry is intended.

Schema fields and indexes are a first design pass. Confirm exact units, retention policy, access rules, and payment provider semantics before production migrations.
