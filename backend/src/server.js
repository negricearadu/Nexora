import "dotenv/config"; // încarcă .env în process.env
import app from "./app.js";
import { pool } from "./db.js";

const port = Number(process.env.PORT) || 3001;

// Verifică legătura cu baza de date înainte de a primi cereri
try {
  await pool.query("SELECT 1");
  console.log("Conectat la MariaDB");
} catch (error) {
  console.error("Nu mă pot conecta la baza de date:", error.message);
  process.exit(1);
}

app.listen(port, () => {
  console.log(`Nexora API ascultă pe http://localhost:${port}`);
});
