import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";
import AuthPreview from "../components/AuthPreview.jsx";
import styles from "./AuthForm.module.css";

const PAROLA_MIN = 8;

export default function RegisterPage() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [nume, setNume] = useState("");
  const [email, setEmail] = useState("");
  const [parola, setParola] = useState("");
  const [confirmare, setConfirmare] = useState("");
  const [eroare, setEroare] = useState("");
  const [trimite, setTrimite] = useState(false);

  if (user) return <Navigate to="/" replace />;

  function valideaza() {
    if (!nume.trim()) return "Numele este obligatoriu.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return "Email invalid.";
    if (parola.length < PAROLA_MIN) {
      return `Parola trebuie să aibă minimum ${PAROLA_MIN} caractere.`;
    }
    if (parola !== confirmare) return "Parolele nu coincid.";
    return "";
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const mesaj = valideaza();
    if (mesaj) {
      setEroare(mesaj);
      return;
    }

    setEroare("");
    setTrimite(true);
    try {
      await register(nume.trim(), email, parola);
      navigate("/", { replace: true });
    } catch (error) {
      setEroare(error.message);
    } finally {
      setTrimite(false);
    }
  }

  return (
    <main className={styles.page}>
      <div className={styles.shell}>
        <section className={styles.formSide}>
          <h1>Creează un cont</h1>
          <p className={styles.sub}>Primești un spațiu de lucru propriu pentru endpoint-urile API-ului tău.</p>
          <form className={styles.form} onSubmit={handleSubmit} noValidate>
            <label>
              Nume
              <input
                type="text"
                value={nume}
                onChange={(event) => setNume(event.target.value)}
                autoComplete="name"
              />
            </label>
            <label>
              Email
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
                placeholder="nume@companie.ro"
              />
            </label>
            <label>
              Parolă
              <input
                type="password"
                value={parola}
                onChange={(event) => setParola(event.target.value)}
                autoComplete="new-password"
                aria-describedby="parola-hint"
              />
              <span className={styles.hint} id="parola-hint">Minimum {PAROLA_MIN} caractere.</span>
            </label>
            <label>
              Confirmă parola
              <input
                type="password"
                value={confirmare}
                onChange={(event) => setConfirmare(event.target.value)}
                autoComplete="new-password"
              />
            </label>
            {eroare && <p className="error" role="alert">{eroare}</p>}
            <button className="btn btn-primary" type="submit" disabled={trimite}>
              {trimite ? "Se creează contul..." : "Creează contul"}
            </button>
          </form>
          <p className={styles.alt}>Ai deja cont? <Link to="/login">Intră în cont</Link></p>
        </section>
        <AuthPreview />
      </div>
    </main>
  );
}
