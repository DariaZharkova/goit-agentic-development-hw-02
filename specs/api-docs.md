# Spec: API documentation

Roadmap task: "API documentation" in `ROADMAP.md`. Business rules come from `PRD.md`; this spec cites them by number.

## Goal

A client developer can learn every endpoint of mediateka-api, and try each one, from a single page served by the API itself, without reading the code.

## Behavior

Done when:

### Access

1. `GET /docs` opens a Swagger UI page: it redirects (`301`) to `/docs/`, which serves the page.
2. `GET /docs/openapi.yaml` returns the OpenAPI description, stored in the repository as `docs/openapi.yaml`. YAML is the only format.
3. Both answer without a session cookie, in every environment (`development`, `test`, `production`).
4. Any path under `/docs` that does not exist answers the usual `404 Route not found`, for any HTTP method and at any depth. The standard static files of Swagger UI (styles, scripts, icons and the like) may be reachable under `/docs/`.
5. The description and the Swagger UI page are in English.

### Coverage

6. The description covers all 9 current endpoints: `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `GET /auth/me`, `GET /media`, `POST /media`, `GET /media/{id}`, `PATCH /media/{id}`, `DELETE /media/{id}`.
7. For each endpoint the description states:
   - **what it accepts**: path parameters, query parameters and the request body, each with its type, limits, default and required flag, and whether a session cookie is required. An endpoint that takes no input says so.
   - **what it returns**: the success status code and the response schema with an example; a `204` states that there is no body.
   - **which errors it gives**: every error status code the endpoint actually returns, and no code it does not return. A `400` states when it occurs and gives an example, since its message depends on the invalid field; every other code gives its exact message. Each code is checked against the current code before it is written down.
8. Two error bodies are each described once and referenced by the error responses that use them: `{ message, errors }` for every `400`, where `errors` maps a field name (or `body`) to its messages; `{ message }` for every other error code.
9. `500 Internal server error` is described once as a common response and referenced by each endpoint that can return it.
10. No response schema or example contains `userId`.

### Business rules

11. Each endpoint's description carries the `PRD.md` rules (1–15) that apply to it. Examples: a rating is an integer from 1 to 5 and only for completed items (rules 2–3); the server sets the completion date (rule 5); leaving completed clears the rating and the date (rule 7); another user's item answers 404 (rule 10).
12. Behavior behind a `PRD.md` open question is described as current behavior, not as a settled rule. Example: "a rating can be changed but not removed".

### Try it out

13. "Try it out" works for every endpoint from the docs page and sends requests to the host that served the page.
14. A user can call `POST /auth/login` on the page, then call `GET /auth/me` and the `/media` endpoints on the same page, and they succeed with the session from that login. The browser keeps and sends the session cookie; the user does not copy a token.
15. The description states that protected endpoints need the `session` cookie, and that `401 Unauthorized` means the session cookie is missing, unknown, expired or ended by logout.

### Examples

16. The `POST /auth/login` example body holds the demo user: `demo@example.com` / `password123`, with a note that this user exists only after `npm run db:reset` (local development).
17. The `POST /auth/register` example holds made-up data, such as `user@example.com`.

### Keeping it current

18. The Docs section of `CLAUDE.md` has a line: update `docs/openapi.yaml` whenever an endpoint changes.
19. `README.md` has one line that links to the docs page at `http://localhost:3000/docs`.

## Edge cases

- **Demo user missing** (for example in production, or before `npm run db:reset`): "Try it out" on the login example answers `401 Invalid email or password`. The docs page itself still works.
- **Production over plain HTTP**: the session cookie is `Secure` in `production`, so the browser keeps it only over HTTPS. Over plain HTTP, login from the docs page may leave no session, and protected endpoints then answer `401`. This is accepted; the cookie settings stay as they are.
- **Expired or deleted session**: protected endpoints answer `401` on the docs page the same as from any other client.
- **Logout without a session**: `POST /auth/logout` answers `204`; the description says that no session is required.
- **Unknown fields in a body**: answer `400`; the description says that each body rejects unknown fields (rule 9 for updates; current behavior for the other bodies).
- **`PATCH` with an empty body**: answers `400`; the description says that an update needs at least one field (rule 9).
- **JSON body that cannot be parsed**: answers `400` on every endpoint, even on endpoints that take no body. The description says this once, in the general part, and not under each endpoint.
- **Body too large, unsupported charset or content encoding**: on every endpoint, a JSON body over 100 KB answers `413 request entity too large`; an unsupported charset answers `415 unsupported charset "<CHARSET>"`; an unsupported `Content-Encoding` answers `415 unsupported content encoding "<encoding>"`. The general part of the description says that every endpoint can answer them. Each is described once as a common response and referenced by the endpoints that take a JSON body.
- **Missing body or a body that is not an object**: an endpoint that takes a body answers `400` with the message under `errors.body`; its `400` description lists this case.

## Out of scope

- Any change to API behavior, status codes or error messages. Odd behavior found while writing the description is reported to the product owner, and the description keeps the current behavior.
- Any change to the session cookie settings or other security settings.
- Roadmap tasks not yet done: sorting the list by rating, filtering the list by type.
- Deciding the `PRD.md` open questions.
- An automated check that the description matches the routes.
- Server addresses other than the host that served the page.
- A JSON version of the description.
- A docs page in any language other than English.
- API versioning.
- Generating API clients from the description.

## Open questions

None. Add a question here when a behavior of this feature is not decided by `PRD.md` or by the product owner.
