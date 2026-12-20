# Code review — 2026-11-17

## Scope

Reviewed HEAD `4d0b90c0ee299d253e48511d7e084dd4c75a1ac7`: runtime and test source, tracked root configuration, documentation, CI, hooks, and deployment files. Lockfile review targeted the importer and direct dependency pins. Runtime/test review was shared by the coordinator and auth reviewer; deployment review covered the remaining tracked configuration and documentation.

Generated files, `node_modules`, local secrets, and log data were excluded. This report adds no application fixes and preserves `CODE_REVIEW.md`.

## Validation

- Previously completed: `pnpm lint` **PASS**, `pnpm typecheck` **PASS**, `pnpm test` **PASS** (21 files, 95 tests).
- Verification below records the review team's completed probes and static inspection; tests were not rerun while writing this report.
- Docker reproductions used an **existing local application image**, not a fresh build of this HEAD; Dockerfile and Compose conclusions were also checked against source.
- Passing tests do not cover all reported behavior. Mocks miss live Redis offline queuing and failure-path shutdown; normal test mode also disables HTTP request logging and skips auth limiting by default.

## Prioritized findings

### 1. P1 — HTTP completion logs expose authentication cookies

**Location:** `src/configs/logger.ts:59-62`; `src/app.ts:29-39`; `src/modules/auth/auth.utils.ts:76-82`.

- **Trigger / impact:** Register, login, or change password with HTTP logging enabled. Incoming credentials are redacted, but `res.headers["set-cookie"]` is not, exposing a usable JWT to log readers and log storage.
- **Verification:** Actual `pinoHttp` default completion logging with an actual auth cookie retained the token in the response headers.
- **Fix:** Add response `set-cookie` redaction, including `res.headers["set-cookie"]`, and verify completion logs cannot contain the issued token.

### 2. P1 — Direct clients can bypass auth rate limits with forwarded IPs

**Location:** `src/app.ts:23`; `compose.yml:29-30`; `src/middleware/rateLimiter.ts:57-60`; `src/modules/auth/auth.route.ts:12-13`.

- **Trigger / impact:** Connect directly to the publicly published application port and vary `X-Forwarded-For`. Unconditional one-hop proxy trust lets clients change the IP used for register/login rate limiting, bypassing the five-attempt limit.
- **Verification:** A probe using the actual `createRateLimiter` accepted five requests from one IP, then returned 429; changing the forwarded IP returned 200.
- **Fix:** Trust only explicitly configured proxy addresses and restrict direct access when deployed behind a proxy. Disable proxy trust for direct deployments.

### 3. P1 — Uploader tests recursively delete real local uploads

**Location:** `src/middleware/uploader.test.ts:43-46`; `src/middleware/uploader.ts:11-12`.

- **Trigger / impact:** Run `pnpm test` in a working directory containing real `uploads`. Every uploader test's cleanup recursively removes that directory, destroying unrelated local files.
- **Verification:** Static inspection confirms the test imports the same `UPLOADS_DIR` used by the uploader: `path.join(process.cwd(), "uploads")`. No destructive reproduction was required.
- **Fix:** Inject a dedicated per-test temporary upload directory and remove only that directory during cleanup.

### 4. P2 — Same-second password changes leave earlier tokens valid

**Location:** `src/middleware/authCheck.ts:43-45`.

- **Trigger / impact:** Issue a token and change the password within the same second. Flooring the change timestamp and comparing with `>` preserves the earlier token, defeating password-change revocation in that interval.
- **Verification:** An in-memory database probe returned 200 from `/me` with the old token after the change; the replacement token was identical.
- **Fix:** Atomically increment a persisted token version with password changes and validate that version on requests. Changing only `>` to `>=` also invalidates the same-second replacement token.

### 5. P2 — Password validation permits bcrypt-equivalent passwords

**Location:** `src/modules/auth/auth.validation.ts:3-21`; `src/modules/auth/auth.utils.ts:14-25`.

- **Trigger / impact:** Submit passwords longer than bcrypt's 72-byte input limit. Distinct suffixes are silently ignored, so different accepted passwords authenticate as the same credential.
- **Verification:** `"Aa1!" + "x".repeat(68) + "FIRST"` and the same prefix ending in `"SECOND"` both authenticated.
- **Fix:** Enforce a maximum of 72 UTF-8 bytes consistently across password inputs, or migrate to a hashing algorithm that supports the intended input length.

### 7. P2 — Invalid JSON and oversized JSON are reported as server failures

**Location:** `src/middleware/globalErrorhandler.ts:24-27,29-72`; `src/app.ts:21`.

- **Trigger / impact:** Send malformed JSON or JSON over the parser's default 100 KB limit. Parser errors fall through to 500 instead of 400/413, misleading clients and producing fatal-level logs for client input errors.
- **Verification:** Supertest against the actual app returned 500 for both inputs.
- **Fix:** Explicitly map recognized body-parser error types such as `entity.parse.failed` and `entity.too.large` to controlled 400 and 413 responses.

### 8. P2 — Redis outages can leave cache and auth-limit requests waiting indefinitely

**Location:** `src/configs/redis.ts:7-12`; `src/utils/redis.ts:44-48`; `src/middleware/rateLimiter.ts:43-46`; `src/modules/auth/auth.route.ts:12-13`.

- **Trigger / impact:** Redis is unreachable while the client is connecting or reconnecting. Default offline queuing and no command deadline keep promises pending, so cache catch blocks never provide a timely fallback. Register/login also actively use this client through the rate limiter's `sendCommand`, making the outage relevant to live auth routes.
- **Verification:** The installed `createClient` against an unreachable endpoint left `get` pending after 250 ms; source provides no command deadline and retains default reconnect behavior. The probe establishes pending behavior, while configuration establishes the absence of an application bound.
- **Fix:** Disable offline queuing, check readiness, and bound command execution. Cache consumers may fall back; the auth limiter must return a controlled dependency failure rather than silently bypassing rate-limit enforcement.

### 12. P2 — Numeric environment transforms accept invalid settings

**Location:** `src/configs/env.ts:11-14,19-31`.

- **Trigger / impact:** Supply nonnumeric or negative values. `parseInt` transforms have no finite, integer, or range validation, allowing invalid settings through startup checks: a NaN port cannot validly listen, a `NaNm` JWT lifetime throws, and NaN bcrypt rounds are accepted by bcrypt rather than enforcing the configured cost.
- **Verification:** Actual schema `safeParse` accepted `PORT=abc`, `BCRYPT_SALT_ROUNDS=abc`, and `JWT_ACCESS_EXPIRES_IN_MINUTES=abc`, producing NaN. Node's `createServer().listen(NaN)` threw `ERR_SOCKET_BAD_PORT`; JWT signing rejected `NaNm`. `bcrypt.hash(password, NaN)` silently used 10 rounds, confirmed with `getRounds`.
- **Fix:** Validate complete numeric inputs as finite integers with setting-specific ranges, including valid ports, positive lifetimes/TTLs, and supported bcrypt costs. Apply safe defaults only to omitted values, separately from invalid-input handling.
