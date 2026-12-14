import EndpointCard from "./EndpointCard.jsx";
import styles from "./EndpointList.module.css";

export default function EndpointList({ endpoints, onToggle, onDelete }) {
  if (endpoints.length === 0) {
    return (
      <div className="empty" data-testid="empty">
        <p className={styles.emptyTitle}>Nu există niciun endpoint.</p>
        <p className={styles.emptyText}>Adaugă primul endpoint din formularul de mai sus.</p>
      </div>
    );
  }

  return (
    <div className={styles.table}>
      {/* Capul de tabel este doar vizual; fiecare rând își descrie singur coloanele */}
      <div className={styles.head} aria-hidden="true">
        <span />
        <span>Metodă</span>
        <span>Cale</span>
        <span>Categorie</span>
        <span>Stare</span>
        <span />
      </div>
      <ul className={styles.list}>
        {endpoints.map((endpoint) => (
          <EndpointCard
            key={endpoint.id}
            endpoint={endpoint}
            onToggle={onToggle}
            onDelete={onDelete}
          />
        ))}
      </ul>
    </div>
  );
}
