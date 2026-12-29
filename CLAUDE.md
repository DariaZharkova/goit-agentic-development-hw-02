# mediateka-api

REST API for a personal media list. Express 5, Prisma 7 on SQLite, Zod 4. Node runs `.ts` files directly; there is no build step.

## Docs

- `PRD.md`: product scope and business rules. Read it before you change behavior of `/auth` or `/media`, add a feature, or touch a rule listed there as open.
- `ROADMAP.md`: planned tasks in priority order. Read it when you pick the next task.
- `specs/`: one spec per feature. Read the feature's spec before you implement, change or review that feature.
- `docs/openapi.yaml`: the OpenAPI description served at `/docs`. Update it whenever an endpoint changes.

## Reuse before you write

Each feature folder has `*.router.ts` → `*.controller.ts` → `*.service.ts`, with schemas in `*.schema.ts`. Extend these files; reach for the helpers below instead of new ones.

- Validation: `validate({ body, query, params })` in `src/middleware/validate.ts`. Parsed body replaces `req.body`; parsed query and params land in `res.locals.query` and `res.locals.params`.
- Current user: `getAuthUser(res)` in `src/middleware/authenticate.ts`, after the `authenticate` middleware.
- Session cookie: `readSessionToken`, `setSessionCookie`, `clearSessionCookie` in `src/middleware/authenticate.ts`.
- Token hashing: `hashToken` in `src/helpers/hash-token.ts`.
- Errors: throw `createError(status, message)` from `http-errors`, or a `ZodError`. `src/middleware/error-handler.ts` turns them into `{ message, errors }` responses.
- Status, rating and `completedAt`: `applyCompletionRule` in `src/media/completion-rule.ts`. Route every create and update of a media item through it.
- Schemas: `src/auth/auth.schema.ts` (`registerSchema`, `loginSchema`); `src/media/media.schema.ts` (`mediaTypeSchema`, `mediaStatusSchema`, `ratingSchema`, `createMediaSchema`, `updateMediaSchema`, `listMediaQuerySchema`, `mediaIdParamsSchema`). Build enum schemas from the Prisma enums, as `media.schema.ts` does.
- Env: read config from `env` in `src/config/env.ts`; add new variables to its schema and to `.env.example`.

## Checks

Run all of them after a change; each one passes on a clean tree.

- `npm run lint`
- `npm run typecheck`
- `npm run format:check`

## Gotchas

- Import local files with the `.ts` extension. `tsconfig.json` sets `erasableSyntaxOnly`, so write union types and `as const` objects instead of TS `enum`, `namespace` or constructor parameter properties.
- Import Prisma from `generated/prisma/` (for example `../../generated/prisma/client.ts`). It is generated and gitignored; after a change to `prisma/schema.prisma` it needs `npx prisma generate`.
- Scope every media query by `userId`. Another user's item answers 404, the same as a missing one.
- Select media fields through `mediaSelect` in `src/media/media.service.ts`, so responses never carry `userId`.
- Body schemas use `z.strictObject` (unknown keys give 400). Query and params schemas use `z.object`.
- Express 5 forwards errors thrown in async handlers; throw instead of calling `next(err)`.
- `npm test` deletes `test.db` and runs `prisma migrate deploy` on it (`vitest.global-setup.ts`). `npm run db:reset` wipes and reseeds `dev.db`. Both change database files.
