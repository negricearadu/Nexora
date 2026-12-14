import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import EndpointForm from "../components/EndpointForm.jsx";
import EndpointPath from "../components/EndpointPath.jsx";
import { ChevronIcon } from "../components/Icons.jsx";
import { deleteEndpoint, fetchCategorii, fetchEndpoint, updateEndpoint } from "../api.js";
import { METHOD_LABELS } from "../constants.js";
import styles from "./EndpointDetailPage.module.css";

const EXAMPLE_HOST = "https://api.example.com";

function Breadcrumb({ id }) {
  return (
    <nav className={styles.breadcrumb} aria-label="Ești aici">
      <Link to="/">Endpoint-uri</Link>
      <ChevronIcon size={14} />
      <span aria-current="page">Endpoint #{id}</span>
    </nav>
  );
}

// Exemplul de cerere, colorat ca într-o documentație API
function CurlExample({ endpoint }) {
  const hasBody = endpoint.method === "POST" || endpoint.method === "PUT";
  const path = endpoint.path.startsWith("/") ? endpoint.path : `/${endpoint.path}`;

  return (
    <section className={styles.code} aria-labelledby="example-title">
      <div className={styles.codeHead}>
        <h2 id="example-title">Exemplu de cerere</h2>
        <span>cURL</span>
      </div>
      <pre>
        <code>
          <span className={styles.tokenMuted}>curl</span> -X {endpoint.method}{" "}
          <span className={styles.tokenUrl}>{EXAMPLE_HOST}<EndpointPath path={path} /></span> \{"\n"}
          {"  "}-H <span className={styles.tokenString}>"Authorization: Bearer $TOKEN"</span>
          {hasBody && (
            <>
              {" "}\{"\n"}
              {"  "}-H <span className={styles.tokenString}>"Content-Type: application/json"</span> \{"\n"}
              {"  "}-d <span className={styles.tokenString}>'{"{ }"}'</span>
            </>
          )}
        </code>
      </pre>
      <p className={styles.codeNote}>
        Adresa serverului este un exemplu; parametrii dintre acolade se înlocuiesc cu valori reale.
      </p>
    </section>
  );
}

export default function EndpointDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [endpoint, setEndpoint] = useState(null);
  const [categorii, setCategorii] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);

  // Efectul rulează din nou la fiecare schimbare a id-ului din adresă
  useEffect(() => {
    let ignore = false;
    async function load() {
      try {
        const [dateEndpoint, dateCategorii] = await Promise.all([
          fetchEndpoint(id),
          fetchCategorii(),
        ]);
        if (!ignore) {
          setEndpoint(dateEndpoint);
          setCategorii(dateCategorii);
          setError(""); // o eroare de la un id anterior nu mai este valabilă
        }
      } catch (requestError) {
        if (!ignore) setError(requestError.message);
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    load();
    return () => {
      ignore = true;
    };
  }, [id]);

  // „Modifică” din CRUD: PATCH, apoi se afișează ce a întors serverul
  async function handleSave(changes) {
    const saved = await updateEndpoint(endpoint.id, changes);
    setEndpoint(saved);
    setEditing(false);
  }

  async function handleDelete() {
    if (!window.confirm(`Ștergi endpoint-ul „${endpoint.method} ${endpoint.path}”?`)) return;
    try {
      await deleteEndpoint(endpoint.id);
      navigate("/"); // înapoi la listă după ștergere
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  if (loading) {
    return (
      <main className={styles.page}>
        <Breadcrumb id={id} />
        <p className="info" data-testid="loading">Se încarcă endpoint-ul...</p>
      </main>
    );
  }

  if (!endpoint) {
    return (
      <main className={styles.page}>
        <Breadcrumb id={id} />
        <section className={`panel ${styles.missing}`}>
          <h1>Endpoint-ul nu a fost găsit</h1>
          <p className="error" data-testid="error">
            Endpoint-ul #{id} nu a putut fi încărcat: {error || "nu există"}.
          </p>
          <Link className="btn" to="/">Înapoi la endpoint-uri</Link>
        </section>
      </main>
    );
  }

  const methodClass = `method method-${endpoint.method.toLowerCase()}`;

  return (
    <main className={styles.page}>
      <Breadcrumb id={endpoint.id} />
      <article data-testid="detail">
        {editing ? (
          <section className={`panel ${styles.editPanel}`}>
            <div className={styles.editHead}>
              <h1>Editează endpoint-ul</h1>
              <p>Modificările se salvează pe server și apar imediat în listă.</p>
            </div>
            <EndpointForm
              categorii={categorii}
              initial={endpoint}
              onSubmit={handleSave}
              onCancel={() => setEditing(false)}
              submitLabel="Salvează modificările"
              resetAfterSave={false}
              showStatus
              variant="stacked"
            />
          </section>
        ) : (
          <>
            <header className={styles.header}>
              <div className={styles.heading}>
                <div className={styles.tags}>
                  <span className={methodClass}>{METHOD_LABELS[endpoint.method]}</span>
                  <span className={`status ${endpoint.documented ? "status-done" : "status-pending"}`}>
                    {endpoint.documented ? "Documentat" : "Nedocumentat"}
                  </span>
                </div>
                <h1 data-testid="detail-title">
                  <EndpointPath path={endpoint.path} />
                </h1>
                <p className={styles.lead}>{endpoint.description || "Fără descriere."}</p>
              </div>
              <div className={styles.actions}>
                <button className="btn btn-primary" type="button" onClick={() => setEditing(true)} data-testid="detail-edit">
                  Editează
                </button>
                <button className="btn btn-danger" type="button" onClick={handleDelete} data-testid="detail-delete">
                  Șterge
                </button>
              </div>
            </header>

            {error && <p className={`error ${styles.actionError}`} data-testid="error">{error}</p>}

            <div className={styles.grid}>
              <section className={`panel ${styles.details}`} aria-labelledby="details-title">
                <h2 id="details-title">Detalii</h2>
                <dl className={styles.fields}>
                  <div><dt>Metodă</dt><dd><code>{endpoint.method}</code></dd></div>
                  <div><dt>Cale</dt><dd><code>{endpoint.path}</code></dd></div>
                  <div><dt>Categorie</dt><dd>{endpoint.categorie_nume ?? "Fără categorie"}</dd></div>
                  <div><dt>Stare</dt><dd>{endpoint.documented ? "Documentat" : "Nedocumentat"}</dd></div>
                  <div><dt>Creat la</dt><dd>{new Date(endpoint.created_at).toLocaleString("ro-RO")}</dd></div>
                  <div><dt>ID</dt><dd><code>{endpoint.id}</code></dd></div>
                </dl>
              </section>
              <CurlExample endpoint={endpoint} />
            </div>
          </>
        )}
      </article>
    </main>
  );
}
