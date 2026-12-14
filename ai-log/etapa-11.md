# Stage 11: JWT authentication

## Tools

- GitHub Copilot (Copilot SDK in VS Code)
- Node.js, npm, Vite, Docker Compose, MariaDB, Express, React, `bcryptjs`, and `jsonwebtoken`

## Work completed

- Added `/auth/register`, `/auth/login`, and `/auth/me`. Registration validates the name, email, and minimum password length; stores a bcrypt hash; returns only public user fields; and reports duplicate emails as 409. Login gives the same 401 message for an unknown email and a wrong password.
- Added JWT middleware and startup validation for a `JWT_SECRET` of at least 32 characters. `/endpoints` is protected, and all endpoint queries use only `req.user.id`; the client cannot choose an owner. Categories remain shared.
- Replaced the Stage 10 demo seed with Ana and Bogdan, using the `parola123` bcrypt hash and different endpoint records.
- Added token persistence, automatic authorization headers, session verification after refresh, private routes, login and registration pages, and logout UI. Existing endpoint routes and their `data-testid` markers remain in place.
- Updated the README with Stage 11 instructions and a verification checklist.

## Verification

- Installed portable Node.js 26.15.0 and used npm to install `bcryptjs` and `jsonwebtoken` in the backend and restore frontend dependencies from its lockfile.
- `npm run build` passed in `frontend/`; Node syntax checks passed for backend source files; `npm audit` reported zero vulnerabilities for both packages.
- Verified the seeded bcrypt hash against `parola123`.
- With MariaDB running on host port 3307, checked registration, bcrypt storage, secret-free user responses, `/auth/me`, missing and invalid token responses, equal login errors, cross-user list isolation, and 404 for another user's endpoint on GET, PATCH, and DELETE.
- In the browser, logged in as Ana and Bogdan, confirmed their endpoint lists were separate, refreshed while logged in, and verified logout returned to `/login`.
- The host's port 3306 was already occupied, so the local ignored `.env` files use port 3307; the tracked examples retain the default 3306. No existing volume was deleted.

## Publication

No commit or push was created, as requested. The Stage 11 commit permalink (S11-R9) remains for the project owner to add after publishing.
