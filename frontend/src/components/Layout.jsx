import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";
import { EndpointsIcon, InfoIcon, LogoutIcon, MoonIcon, SunIcon } from "./Icons.jsx";
import styles from "./Layout.module.css";

const THEME_KEY = "nexora_theme";

function initialTheme() {
  const saved = localStorage.getItem(THEME_KEY);
  if (saved === "light" || saved === "dark") return saved;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function initials(nume = "") {
  return nume
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

function Brand() {
  return (
    <Link className={styles.brand} to="/">
      <span className={styles.mark} aria-hidden="true">N</span>
      <span>Nexora</span>
    </Link>
  );
}

export default function Layout() {
  const { user, verificare, logout } = useAuth();
  const navigate = useNavigate();
  const [theme, setTheme] = useState(initialTheme);

  // Tema este o stare React; atributul data-theme de pe <html> schimbă variabilele CSS
  function toggleTheme() {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    document.documentElement.dataset.theme = nextTheme;
    localStorage.setItem(THEME_KEY, nextTheme);
  }

  function handleLogout() {
    logout();
    navigate("/login");
  }

  const themeLabel = theme === "dark" ? "Mod luminos" : "Mod întunecat";
  const ThemeIcon = theme === "dark" ? SunIcon : MoonIcon;

  // Utilizator autentificat: aplicația cu bară laterală
  if (user) {
    return (
      <div className={styles.shell}>
        <aside className={styles.sidebar}>
          <Brand />
          {/* NavLink marchează singur pagina curentă; "end" cere potrivire exactă pentru "/" */}
          <nav className={styles.sideNav} aria-label="Navigare principală" data-testid="nav">
            <NavLink to="/" end>
              <EndpointsIcon />
              <span>Endpoint-uri</span>
            </NavLink>
            <NavLink to="/despre">
              <InfoIcon />
              <span>Despre</span>
            </NavLink>
          </nav>
          <div className={styles.account}>
            <div className={styles.identityRow}>
              <span className={styles.avatar} aria-hidden="true">{initials(user.nume)}</span>
              <span className={styles.identity}>
                <span className={styles.user}>{user.nume}</span>
                <span className={styles.email}>{user.email}</span>
              </span>
            </div>
            <div className={styles.accountActions}>
              <button
                className={styles.ghostButton}
                type="button"
                onClick={toggleTheme}
              >
                <ThemeIcon />
                {themeLabel}
              </button>
              <button
                className={styles.ghostButton}
                type="button"
                onClick={handleLogout}
                data-testid="logout"
              >
                <LogoutIcon />
                Ieșire
              </button>
            </div>
          </div>
        </aside>
        <div className={styles.workspace}>
          <Outlet />
        </div>
      </div>
    );
  }

  // Vizitator: bară de sus simplă
  return (
    <div className={styles.public}>
      <header className={styles.topbar}>
        <Brand />
        <div className={styles.topActions}>
          <nav className={styles.topNav} aria-label="Navigare principală" data-testid="nav">
            <NavLink to="/despre">Despre</NavLink>
            {!verificare && (
              <>
                <NavLink to="/login">Autentificare</NavLink>
                <NavLink className={`btn btn-primary ${styles.cta}`} to="/register">Cont nou</NavLink>
              </>
            )}
          </nav>
          <button
            className={styles.iconButton}
            type="button"
            onClick={toggleTheme}
            aria-label={themeLabel}
            title={themeLabel}
          >
            <ThemeIcon />
          </button>
        </div>
      </header>
      <Outlet />
      <footer className={styles.footer}>
        <span>© {new Date().getFullYear()} Nexora</span>
        <span>Proiect pentru disciplina Tehnologii Web</span>
      </footer>
    </div>
  );
}
