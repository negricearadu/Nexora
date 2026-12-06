# Stage 10: MariaDB and full CRUD

## Tools

- Claude Code (Claude Opus 5.5)
- Docker Compose, MariaDB 11.4, `mysql2`, `dotenv`, Express, React, and Vite

## Conversations

### 1. Fix the Stage 9 evaluation failures

- **Asked:** The Stage 9 evaluation reported `POST /endpoints` answering 400, so the detail, PATCH, and DELETE checks could not run, and adding from the UI failed (also blocking the Stage 7 checks S7-R3 and S7-R5).
- **Got:** The cause was the rule that a path must start with `/`. The automated check sends a plain title from `tw.json` as the path, so both the server validation and the form rejected it. The rule was removed from `backend/src/validation.js` and `EndpointForm.jsx`; any non-empty path of at most 120 characters is accepted.
- **Changed or rejected:** The commit message `Etapa 9` was not rewritten, as the evaluation asks; Stage 10 commits use the `Stage 10: ...` format.

### 2. Move the data to MariaDB in Docker

- **Asked:** Follow the Stage 10 guide: a `docker-compose.yml` with a MariaDB service, a data volume, `database/schema.sql` mounted in `/docker-entrypoint-initdb.d`, and passwords in `.env` with only `.env.example` on GitHub.
- **Got:** Three tables, `users`, `categorii`, and `endpoints`, with primary keys, foreign keys (`ON DELETE CASCADE` for the user, `ON DELETE SET NULL` for the category), `ENUM('GET', 'POST', 'PUT', 'DELETE')` for the method, and `BOOLEAN` for the documented state. The seed data keeps the earlier Nexora endpoints, grouped into the categories `Utilizatori`, `Proiecte`, and `Autentificare`, plus one endpoint without a category. A root `.gitignore` covers `node_modules`, `dist`, and `.env`.
- **Changed or rejected:** The entity table is `endpoints` instead of the guide's `tasks`, and the second table keeps the name `categorii`, because the categories play the role of OpenAPI tags. The ENUM values match `METHODS` in `validation.js` and `constants.js`. The application connects with its own `nexora` user, never `root`.

### 3. Rewrite the routes on the database

- **Asked:** Replace the in-memory array with a connection pool and parameterized queries, add the JOIN with the category, and turn a missing category into a 400 response.
- **Got:** `backend/src/db.js` creates the `mysql2` pool. `server.js` loads `.env` through `dotenv/config` and runs `SELECT 1` before listening, so a stopped database gives a clear message instead of failing requests. Every route in `routes/endpoints.js` uses `?` placeholders and the shared `SELECT_ENDPOINT` query with `LEFT JOIN categorii`. Responses map `documented` from 0/1 to a boolean, and POST and PATCH return the row read back through the JOIN. `GET /categorii` lists the categories, and `ER_NO_REFERENCED_ROW_2` becomes `{ "error": "Categoria nu există" }` with 400.
- **Changed or rejected:** In PATCH, the column names come only from the keys accepted by `validateEndpoint`, never from the request, and an empty update returns 400. The npm scripts now run plain `node src/server.js` because `dotenv` loads `.env`. Validation also limits the description to 255 characters to match the column.

### 4. Reuse the form for editing and add deletion on the detail page

- **Asked:** Make the form reusable for add and edit, show the category in the list, and add edit and delete buttons on the detail page.
- **Got:** `EndpointForm` takes `initial`, `onSubmit`, `submitLabel`, `resetAfterSave`, `showStatus`, and `categorii`, and gets a category select (`form-categorie_id`) and, when editing, a documented checkbox (`form-documented`). The list page loads endpoints and categories in parallel with `Promise.all` and puts a new endpoint at the top, matching the server order. Cards show the category name next to the method badge. The detail page switches between display and edit mode, saves with PATCH, and deletes after `confirm`, then returns to the list (`detail-edit`, `detail-delete`).
- **Changed or rejected:** The existing Stage 7 and Stage 8 `data-testid` attributes and the Nexora styling were kept. `tw.json` received `categorie_id` in `sample` and `"categories": "categorii"`.

## Verification

- `docker compose up -d` started MariaDB and reported it healthy; `SHOW TABLES`, the JOIN query, and `information_schema` showed the three tables and both foreign keys, with diacritics stored correctly. The first start failed with `exec format error` from a corrupted local `mariadb:11.4` image; `docker pull mariadb:11.4` fixed it.
- With `npm start` in `backend/` and both `.env` files copied from `.env.example`, curl returned 200 for the list and `/categorii`, 201 for a POST with a plain title, 200 for GET and PATCH on the new id, 204 for DELETE, and 404 for GET after the delete. An empty object and an empty path returned 400 with `{ "error": "..." }`, `categorie_id: 99` returned 400 `Categoria nu există`, a path containing `"'); DROP TABLE endpoints; --` was stored and read back unchanged, and `GET /endpoints/1 OR 1=1` returned 400. The `Access-Control-Allow-Origin` header matched `http://localhost:5173`.
- An added endpoint was still there after restarting the backend and after `docker compose down` and `up -d`; after `docker compose down -v` and `up -d` it was gone and the sample data was back.
- `npm run build` completed in `frontend/`. The built app was driven in Chrome through the `data-testid` attributes: empty submit (error, no request), button disabled while saving, typed text kept after a failed save, add, toggle, and delete each surviving a reload, the category name shown on cards, edit from the detail page (title, category, status) surviving a reload, delete from the detail page returning to the list, and no console errors.
- No commit or push was created. The Stage 10 permalinks and commit checklist items are left for the project owner.
