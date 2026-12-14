# Stage 12: Docker Compose

## Tools

- GitHub Copilot (Copilot SDK in VS Code)
- Docker Compose CLI for configuration validation

## Work completed

- Extended `docker-compose.yml` from the database-only setup to the complete `db`, `backend`, and `frontend` stack. The database is internal to the Compose network, its healthcheck gates backend startup, and the named volume preserves data across `docker compose down` and `up`.
- Added the backend image with production dependencies only and a non-root `node` user, plus a `.dockerignore` that excludes local dependencies, environment files, and Git metadata.
- Updated backend startup to retry the MariaDB connection up to ten times before exiting, while preserving the minimum 32-character `JWT_SECRET` check.
- Added a multi-stage frontend image: Vite builds static assets with Node, and nginx serves the result. `VITE_API_URL` is supplied as a build argument for the browser-visible API address; nginx falls back to `index.html` for React Router paths and caches hashed assets.
- Added root `.env.example` settings for database credentials, JWT configuration, and published app ports. The real `.env` remains ignored. Both backend and frontend lockfiles already exist and are used by `npm ci`.
- Updated the README with Stage 12 startup instructions, the verification table, and publication status.

## Verification

- `docker compose --env-file .env.example config --services` lists `db`, `backend`, and `frontend`. Configuration assertions passed for the internal database hostname, healthy-database dependency, browser-visible API URL, CORS origin, unpublished database port, and the 59-character example JWT secret.
- Docker image builds and a full-stack runtime check could not be run because Docker Desktop's Linux engine is not available in this environment. Node.js and npm are also not on `PATH`.
- No commit or push was created; the project owner will publish the reviewed changes.
