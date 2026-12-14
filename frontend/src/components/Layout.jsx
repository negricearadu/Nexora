import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";
import styles from "./Layout.module.css";

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [theme, setTheme] = useState(() =>
    window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light",
  );

  function toggleTheme() {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    document.documentElement.dataset.theme = nextTheme;
  }

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <NavLink className={styles.brand} to="/">
          <span className={styles.mark} aria-hidden="true">N</span>
          <span>Nexora</span>
        </NavLink>
        <div className={styles.actions}>
          {/* NavLink marchează singur pagina curentă; "end" cere potrivire exactă pentru "/" */}
          <nav className={styles.nav} aria-label="Navigare principală" data-testid="nav">
            {user && <NavLink to="/" end>Endpoint-uri</NavLink>}
            <NavLink to="/despre">Despre</NavLink>
            {user ? (
              <>
                <span className={styles.user}>{user.nume}</span>
                <button className={styles.logout} type="button" onClick={handleLogout} data-testid="logout">
                  Ieșire
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login">Autentificare</NavLink>
                <NavLink to="/register">Cont nou</NavLink>
              </>
            )}
          </nav>
          <button className="btn" type="button" onClick={toggleTheme} aria-pressed={theme === "dark"}>
            {theme === "dark" ? "Mod luminos" : "Mod întunecat"}
          </button>
        </div>
      </header>
      <Outlet />
      <footer className={styles.footer}>
        <span>Nexora · Proiect Tehnologii Web</span>
      </footer>
    </div>
  );
}
