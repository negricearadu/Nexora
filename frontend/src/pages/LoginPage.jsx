import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";
import AuthPreview from "../components/AuthPreview.jsx";
import styles from "./AuthForm.module.css";

const DEMO_PAROLA = "parola123";
const DEMO_CONTURI = [
  { nume: "Ana Demo", email: "ana@nexora.local" },
  { nume: "Bogdan Demo", email: "bogdan@nexora.local" },
];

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

  function completeazaDemo(cont) {
    setEmail(cont.email);
    setParola(DEMO_PAROLA);
    setEroare("");
  }

  return (
    <main className={styles.page}>
      <div className={styles.shell}>
        <section className={styles.formSide}>
          <h1>Intră în cont</h1>
          <p className={styles.sub}>Continuă cu endpoint-urile și documentația API-ului tău.</p>
          <form className={styles.form} onSubmit={handleSubmit} noValidate>
            <label>
              Email
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
                placeholder="nume@companie.ro"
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

          <div className={styles.demo}>
            <h2>Conturi demo</h2>
            <p>Alege un cont ca să completezi formularul. Parola pentru ambele este <code>{DEMO_PAROLA}</code>.</p>
            <div className={styles.demoAccounts}>
              {DEMO_CONTURI.map((cont) => (
                <button
                  key={cont.email}
                  className={styles.demoAccount}
                  type="button"
                  onClick={() => completeazaDemo(cont)}
                >
                  {cont.nume}
                  <span>{cont.email}</span>
                </button>
              ))}
            </div>
          </div>
        </section>
        <AuthPreview />
      </div>
    </main>
  );
}
