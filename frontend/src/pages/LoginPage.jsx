import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";
import styles from "./AuthForm.module.css";

export default function LoginPage() {
  const { user, login } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [parola, setParola] = useState("");
  const [eroare, setEroare] = useState("");
  const [trimite, setTrimite] = useState(false);
  const destinatie = location.state?.from?.pathname || "/";

  if (user) return <Navigate to={destinatie} replace />;

  async function handleSubmit(event) {
    event.preventDefault();
    if (!email.trim() || !parola) {
      setEroare("Completează email-ul și parola.");
      return;
    }

    setEroare("");
    setTrimite(true);
    try {
      await login(email, parola);
      navigate(destinatie, { replace: true });
    } catch (error) {
      setEroare(error.message);
    } finally {
      setTrimite(false);
    }
  }

  return (
    <main className={styles.container}>
      <section className={`panel ${styles.wrap}`}>
        <h1>Autentificare</h1>
        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              data-testid="login-email"
            />
          </label>
          <label>
            Parolă
            <input
              type="password"
              value={parola}
              onChange={(event) => setParola(event.target.value)}
              autoComplete="current-password"
              data-testid="login-password"
            />
          </label>
          {eroare && <p className="error" role="alert" data-testid="login-error">{eroare}</p>}
          <button className="btn btn-primary" type="submit" disabled={trimite} data-testid="login-submit">
            {trimite ? "Se verifică..." : "Intră în cont"}
          </button>
        </form>
        <p className={styles.alt}>Nu ai cont? <Link to="/register">Creează unul</Link></p>
        <p className={styles.demo}>Conturi demo: ana@nexora.local și bogdan@nexora.local / parola123</p>
      </section>
    </main>
  );
}
