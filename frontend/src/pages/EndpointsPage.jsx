import { useEffect, useState } from "react";
import EndpointForm from "../components/EndpointForm.jsx";
import EndpointList from "../components/EndpointList.jsx";
import { SearchIcon } from "../components/Icons.jsx";
import { createEndpoint, deleteEndpoint, fetchCategorii, fetchEndpoints, updateEndpoint } from "../api.js";
import styles from "./EndpointsPage.module.css";

const FILTRE = [
  { value: "toate", label: "Toate" },
  { value: "nedocumentate", label: "Nedocumentate" },
  { value: "documentate", label: "Documentate" },
];

export default function EndpointsPage() {
  const [endpoints, setEndpoints] = useState([]);
  const [categorii, setCategorii] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [filtru, setFiltru] = useState("toate");
  const [cautare, setCautare] = useState("");

  useEffect(() => {
    let ignore = false;
    async function load() {
      try {
        // cele două cereri pleacă în paralel
        const [dateEndpoints, dateCategorii] = await Promise.all([
          fetchEndpoints(),
          fetchCategorii(),
        ]);
        if (!ignore) {
          setEndpoints(dateEndpoints);
          setCategorii(dateCategorii);
        }
      } catch (requestError) {
        if (!ignore) setError(requestError.message);
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    load();
    return () => { ignore = true; };
  }, []);

  async function handleAdd(endpoint) {
    const saved = await createEndpoint(endpoint);
    setEndpoints((previous) => [saved, ...previous]); // cele mai noi primele, ca la server
  }

  async function handleToggle(id) {
    setActionError("");
    try {
      const current = endpoints.find((endpoint) => endpoint.id === id);
      const saved = await updateEndpoint(id, { documented: !current.documented });
      setEndpoints((previous) => previous.map((endpoint) => endpoint.id === id ? saved : endpoint));
    } catch (requestError) {
      setActionError(requestError.message);
    }
  }

  async function handleDelete(id) {
    setActionError("");
    try {
      await deleteEndpoint(id);
      setEndpoints((previous) => previous.filter((endpoint) => endpoint.id !== id));
    } catch (requestError) {
      setActionError(requestError.message);
    }
  }

  // Valori derivate din listă, calculate la fiecare randare (nu sunt stare separată)
  const total = endpoints.length;
  const documented = endpoints.filter((endpoint) => endpoint.documented).length;
  const undocumented = total - documented;
  const coverage = total === 0 ? 0 : Math.round((documented / total) * 100);
  const counts = { toate: total, nedocumentate: undocumented, documentate: documented };

  const termen = cautare.trim().toLowerCase();
  const visible = endpoints.filter((endpoint) => {
    if (filtru === "documentate" && !endpoint.documented) return false;
    if (filtru === "nedocumentate" && endpoint.documented) return false;
    if (!termen) return true;
    return [endpoint.path, endpoint.description, endpoint.categorie_nume]
      .some((value) => value?.toLowerCase().includes(termen));
  });

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div className={styles.titleBlock}>
          <h1>Endpoint-uri</h1>
          <p>Endpoint-urile API-ului tău și starea documentației lor. Bifează un rând când documentația lui este completă.</p>
        </div>
        {!loading && !error && (
          <div className={styles.coverage}>
            <div className={styles.coverageTop}>
              <span>Acoperirea documentației</span>
              <strong>{coverage}%</strong>
            </div>
            <div
              className={styles.bar}
              role="progressbar"
              aria-label="Acoperirea documentației"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={coverage}
            >
              <span style={{ width: `${coverage}%` }} />
            </div>
            <p>{documented} din {total} endpoint-uri documentate</p>
          </div>
        )}
      </header>

      <section className={`panel ${styles.addPanel}`} aria-labelledby="add-title">
        <div className={styles.panelHead}>
          <h2 id="add-title">Adaugă endpoint</h2>
          <p>Calea poate conține parametri între acolade, de exemplu <code>/users/{"{id}"}</code>.</p>
        </div>
        <EndpointForm categorii={categorii} onSubmit={handleAdd} />
      </section>

      <section className="panel" aria-labelledby="list-title">
        <div className={styles.toolbar}>
          <h2 id="list-title" className="sr-only">Lista endpoint-urilor</h2>
          <div className={styles.tabs} role="group" aria-label="Filtrează după stare">
            {FILTRE.map((optiune) => (
              <button
                key={optiune.value}
                type="button"
                className={styles.tab}
                aria-pressed={filtru === optiune.value}
                onClick={() => setFiltru(optiune.value)}
              >
                {optiune.label}
                <span className={styles.count}>{counts[optiune.value]}</span>
              </button>
            ))}
          </div>
          <label className={styles.search}>
            <SearchIcon />
            <span className="sr-only">Caută endpoint-uri</span>
            <input
              type="search"
              value={cautare}
              onChange={(event) => setCautare(event.target.value)}
              placeholder="Caută după cale, descriere sau categorie"
            />
          </label>
        </div>

        {actionError && (
          <p className={`error ${styles.message}`} role="alert" data-testid="action-error">{actionError}</p>
        )}
        {loading && <p className="info" data-testid="loading">Se încarcă endpoint-urile...</p>}
        {error && (
          <p className={`error ${styles.message}`} data-testid="error">
            Nu am putut încărca datele: {error}. Pornește API-ul din folderul <code>backend</code> cu <code>npm run dev</code>.
          </p>
        )}
        {!loading && !error && (
          total > 0 && visible.length === 0 ? (
            <div className="empty">
              Niciun endpoint nu corespunde filtrului.{" "}
              <button
                className={styles.reset}
                type="button"
                onClick={() => { setFiltru("toate"); setCautare(""); }}
              >
                Arată toate endpoint-urile
              </button>
            </div>
          ) : (
            <EndpointList endpoints={visible} onToggle={handleToggle} onDelete={handleDelete} />
          )
        )}
      </section>
    </main>
  );
}
