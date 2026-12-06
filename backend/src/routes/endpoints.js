import { Router } from "express";
import { pool } from "../db.js";
import { parseId, validateEndpoint } from "../validation.js";

const router = Router();

// Etapa 10: utilizator demo fix. În Etapa 11 este înlocuit cu id-ul din token.
const DEMO_USER_ID = 1;

// JOIN cu categorii, ca răspunsul să conțină și numele categoriei
const SELECT_ENDPOINT = `
  SELECT e.id, e.path, e.method, e.description, e.documented, e.categorie_id,
         c.nume AS categorie_nume, e.created_at
  FROM endpoints e
  LEFT JOIN categorii c ON c.id = e.categorie_id
`;

// MariaDB întoarce BOOLEAN ca 0 sau 1
function mapEndpoint(row) {
  return { ...row, documented: Boolean(row.documented) };
}

async function getEndpoint(id, userId) {
  const [rows] = await pool.query(
    `${SELECT_ENDPOINT} WHERE e.id = ? AND e.user_id = ?`,
    [id, userId],
  );
  return rows.length ? mapEndpoint(rows[0]) : null;
}

// Validează :id și încarcă endpoint-ul, sau răspunde cu 400 / 404
async function loadEndpoint(req, res) {
  const id = parseId(req.params.id);
  if (id === null) {
    res.status(400).json({ error: "ID invalid" });
    return null;
  }

  const endpoint = await getEndpoint(id, DEMO_USER_ID);
  if (!endpoint) {
    res.status(404).json({ error: "Endpoint-ul nu există" });
    return null;
  }
  return endpoint;
}

// GET /endpoints
router.get("/", async (req, res) => {
  const [rows] = await pool.query(
    `${SELECT_ENDPOINT} WHERE e.user_id = ? ORDER BY e.documented ASC, e.created_at DESC, e.id DESC`,
    [DEMO_USER_ID],
  );
  res.json(rows.map(mapEndpoint));
});

// GET /endpoints/:id
router.get("/:id", async (req, res) => {
  const endpoint = await loadEndpoint(req, res);
  if (endpoint) res.json(endpoint);
});

// POST /endpoints
router.post("/", async (req, res) => {
  const { errors, data } = validateEndpoint(req.body);
  if (errors.length > 0) {
    res.status(400).json({ error: errors.join("; ") });
    return;
  }

  // Semnele de întrebare țin datele în afara textului SQL: fără SQL injection
  const [result] = await pool.query(
    `INSERT INTO endpoints (user_id, categorie_id, path, method, description, documented)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [DEMO_USER_ID, data.categorie_id, data.path, data.method, data.description, data.documented],
  );
  res.status(201).json(await getEndpoint(result.insertId, DEMO_USER_ID));
});

// PATCH /endpoints/:id (modificare parțială)
router.patch("/:id", async (req, res) => {
  const endpoint = await loadEndpoint(req, res);
  if (!endpoint) return;

  const { errors, data } = validateEndpoint(req.body, { partial: true });
  if (errors.length > 0) {
    res.status(400).json({ error: errors.join("; ") });
    return;
  }

  const columns = Object.keys(data); // doar câmpurile acceptate de validateEndpoint
  if (columns.length === 0) {
    res.status(400).json({ error: "Nimic de actualizat" });
    return;
  }

  const set = columns.map((column) => `${column} = ?`).join(", ");
  await pool.query(
    `UPDATE endpoints SET ${set} WHERE id = ? AND user_id = ?`,
    [...columns.map((column) => data[column]), endpoint.id, DEMO_USER_ID],
  );
  res.json(await getEndpoint(endpoint.id, DEMO_USER_ID));
});

// DELETE /endpoints/:id
router.delete("/:id", async (req, res) => {
  const endpoint = await loadEndpoint(req, res);
  if (!endpoint) return;

  await pool.query("DELETE FROM endpoints WHERE id = ? AND user_id = ?", [
    endpoint.id,
    DEMO_USER_ID,
  ]);
  res.status(204).end();
});

export default router;
