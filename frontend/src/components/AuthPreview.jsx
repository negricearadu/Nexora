import EndpointPath from "./EndpointPath.jsx";
import styles from "./AuthPreview.module.css";

// Ilustrație statică pentru paginile de autentificare: un endpoint documentat, ca în referința generată
export default function AuthPreview() {
  return (
    <aside className={styles.preview} aria-hidden="true">
      <div className={styles.window}>
        <div className={styles.bar}>
          <span className={styles.crumbs}>Utilizatori</span>
          <span className={styles.badge}>Documentat</span>
        </div>
        <div className={styles.body}>
          <div className={styles.title}>
            <span className="method method-get">GET</span>
            <EndpointPath path="/users/{id}" />
          </div>
          <p className={styles.description}>Returnează un utilizator după id.</p>

          <h3>Parametri de cale</h3>
          <div className={styles.param}>
            <code>id</code>
            <span>integer</span>
            <span className={styles.required}>obligatoriu</span>
          </div>

          <h3>Răspuns <span className={styles.ok}>200</span></h3>
          <pre>
            {"{\n"}
            {"  "}<span className={styles.key}>"id"</span>: <span className={styles.num}>42</span>,{"\n"}
            {"  "}<span className={styles.key}>"nume"</span>: <span className={styles.str}>"Ana Popescu"</span>,{"\n"}
            {"  "}<span className={styles.key}>"email"</span>: <span className={styles.str}>"ana@exemplu.ro"</span>{"\n"}
            {"}"}
          </pre>
        </div>
      </div>
      <p className={styles.caption}>
        Exemplu de documentație pentru un endpoint: metodă, cale, parametri și răspuns.
      </p>
    </aside>
  );
}
