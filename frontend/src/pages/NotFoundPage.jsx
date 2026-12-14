import { Link, useLocation } from "react-router-dom";
import styles from "./NotFoundPage.module.css";

export default function NotFoundPage() {
  const { pathname } = useLocation();

  return (
    <main className={styles.page}>
      <section className={styles.box} data-testid="not-found">
        <p className={styles.code}>404</p>
        <h1>Pagina nu există</h1>
        <p className={styles.text}>
          Adresa <code>{pathname}</code> nu corespunde niciunei pagini din Nexora. Verifică adresa sau
          întoarce-te la lista de endpoint-uri.
        </p>
        <Link className="btn btn-primary" to="/">Înapoi la endpoint-uri</Link>
      </section>
    </main>
  );
}
