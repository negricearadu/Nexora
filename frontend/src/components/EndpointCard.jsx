import { Link } from "react-router-dom";
import { METHOD_LABELS } from "../constants.js";
import EndpointPath from "./EndpointPath.jsx";
import styles from "./EndpointCard.module.css";

// Un rând din tabelul de endpoint-uri
export default function EndpointCard({ endpoint, onToggle, onDelete }) {
  const methodClass = `method method-${endpoint.method.toLowerCase()}`;
  const cardClassName = endpoint.documented ? `${styles.card} ${styles.done}` : styles.card;

  return (
    <li className={cardClassName} data-testid="item" data-id={endpoint.id}>
      <span className={styles.check}>
        <input
          type="checkbox"
          checked={endpoint.documented}
          onChange={() => onToggle(endpoint.id)}
          aria-label={`Marchează ${endpoint.path} ca documentat`}
          data-testid="item-toggle"
        />
      </span>
      <span className={styles.methodCell}>
        <span className={methodClass} aria-label={`Metoda ${METHOD_LABELS[endpoint.method]}`}>
          {METHOD_LABELS[endpoint.method]}
        </span>
      </span>
      <div className={styles.main}>
        {/* Titlul este link spre pagina de detaliu: /endpoints/:id */}
        <h3 data-testid="item-title">
          <Link to={`/endpoints/${endpoint.id}`} data-testid="item-link">
            <EndpointPath path={endpoint.path} />
          </Link>
        </h3>
        <p>{endpoint.description || "Fără descriere"}</p>
      </div>
      <span className={styles.categorie}>
        {endpoint.categorie_nume ?? <span className={styles.none}>Fără categorie</span>}
      </span>
      <span className={styles.stateCell}>
        <span className={`status ${endpoint.documented ? "status-done" : "status-pending"}`}>
          {endpoint.documented ? "Documentat" : "Nedocumentat"}
        </span>
      </span>
      <span className={styles.actions}>
        <button
          className={styles.delete}
          type="button"
          onClick={() => onDelete(endpoint.id)}
          aria-label={`Șterge endpoint-ul ${endpoint.path}`}
          data-testid="item-delete"
        >
          Șterge
        </button>
      </span>
    </li>
  );
}
