import "dotenv/config"; // încarcă .env în process.env
import app from "./app.js";
import { pool } from "./db.js";

const port = Number(process.env.PORT) || 3001;

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  console.error("JWT_SECRET lipsește sau e prea scurt (minimum 32 de caractere).");
  process.exit(1);
}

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
