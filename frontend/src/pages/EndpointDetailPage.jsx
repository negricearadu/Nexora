import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import EndpointForm from "../components/EndpointForm.jsx";
import { deleteEndpoint, fetchCategorii, fetchEndpoint, updateEndpoint } from "../api.js";
import { METHOD_LABELS } from "../constants.js";
import styles from "./EndpointDetailPage.module.css";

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
      <main className={styles.container}>
        <p className="info" data-testid="loading">Se încarcă endpoint-ul...</p>
      </main>
    );
  }

  if (!endpoint) {
    return (
      <main className={styles.container}>
        <section className="panel">
          <p className="error" data-testid="error">
            Endpoint-ul #{id} nu a putut fi încărcat: {error || "nu există"}.
          </p>
          <Link className="back-link" to="/">← Înapoi la endpoint-uri</Link>
        </section>
      </main>
    );
  }

  return (
    <main className={styles.container}>
      <Link className="back-link" to="/">← Înapoi la endpoint-uri</Link>
      <article className="panel" data-testid="detail">
        <p className="eyebrow">Endpoint #{endpoint.id}</p>
        {editing ? (
          <>
            <h1>Editează endpoint-ul</h1>
            <EndpointForm
              categorii={categorii}
              initial={endpoint}
              onSubmit={handleSave}
              submitLabel="Salvează"
              resetAfterSave={false}
              showStatus
            />
            <button className={styles.cancel} type="button" onClick={() => setEditing(false)}>
              Renunță
            </button>
          </>
        ) : (
          <>
            <h1 className={endpoint.documented ? styles.done : undefined} data-testid="detail-title">
              {endpoint.path}
            </h1>
            <p className={styles.method}>{METHOD_LABELS[endpoint.method]}</p>
            <dl className={styles.fields}>
              <div><dt>Metodă</dt><dd>{endpoint.method}</dd></div>
              <div><dt>Categorie</dt><dd>{endpoint.categorie_nume ?? "Fără categorie"}</dd></div>
              <div><dt>Stare</dt><dd>{endpoint.documented ? "Documentat" : "Nedocumentat"}</dd></div>
              <div><dt>Descriere</dt><dd>{endpoint.description || "Fără descriere."}</dd></div>
              <div><dt>Creat la</dt><dd>{new Date(endpoint.created_at).toLocaleString("ro-RO")}</dd></div>
            </dl>
            {error && <p className="error" data-testid="error">{error}</p>}
            <div className={styles.actions}>
              <button className="btn btn-primary" type="button" onClick={() => setEditing(true)} data-testid="detail-edit">
                Editează
              </button>
              <button className="btn btn-danger" type="button" onClick={handleDelete} data-testid="detail-delete">
                Șterge
              </button>
            </div>
          </>
        )}
      </article>
    </main>
  );
}
