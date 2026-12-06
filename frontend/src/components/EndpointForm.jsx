import { useState } from "react";
import { METHODS } from "../constants.js";
import styles from "./EndpointForm.module.css";

const EMPTY = { path: "", method: "GET", description: "", categorie_id: null, documented: false };
const PATH_MAX = 120;
const DESCRIPTION_MAX = 255;

function validate(path) {
  if (!path) return "Calea endpoint-ului este obligatorie.";
  if (path.length > PATH_MAX) return `Calea nu poate avea mai mult de ${PATH_MAX} de caractere.`;
  return "";
}

// Folosit și la adăugare (pagina cu lista), și la editare (pagina de detaliu).
export default function EndpointForm({
  categorii = [],
  initial = EMPTY,
  onSubmit,
  submitLabel = "Adaugă endpoint",
  resetAfterSave = true,
  showStatus = false,
}) {
  const [form, setForm] = useState({
    path: initial.path,
    method: initial.method,
    description: initial.description ?? "",
    categorie_id: initial.categorie_id ?? null,
    documented: initial.documented,
  });
  const [error, setError] = useState("");
  const [invalid, setInvalid] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  // Valorile din select sunt text: "" devine null (fără categorie), restul număr
  function handleCategorieChange(event) {
    const { value } = event.target;
    setForm((previous) => ({ ...previous, categorie_id: value === "" ? null : Number(value) }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const path = form.path.trim();
    const validationError = validate(path);

    // Validare: dacă există o eroare, nu se trimite nicio cerere
    if (validationError) {
      setError(validationError);
      setInvalid(true);
      return;
    }

    setError("");
    setInvalid(false);
    setSubmitting(true);
    try {
      await onSubmit({
        path,
        method: form.method,
        description: form.description.trim(),
        categorie_id: form.categorie_id,
        documented: form.documented,
      });
      // Formularul se golește doar dacă serverul a confirmat salvarea
      if (resetAfterSave) setForm(EMPTY);
    } catch (requestError) {
      setError(`Endpoint-ul nu a putut fi salvat: ${requestError.message}`);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate data-testid="form">
      <div className={styles.fields}>
        <label>
          Cale endpoint
          <input
            name="path"
            value={form.path}
            onChange={handleChange}
            placeholder="/users/{id}"
            maxLength={PATH_MAX}
            aria-invalid={invalid}
            aria-describedby={error ? "endpoint-form-error" : undefined}
            data-testid="form-title"
          />
        </label>
        <label>
          Metodă
          <select name="method" value={form.method} onChange={handleChange} data-testid="form-method">
            {METHODS.map((method) => (
              <option key={method.value} value={method.value}>{method.label}</option>
            ))}
          </select>
        </label>
        <label>
          Categorie
          <select
            name="categorie_id"
            value={form.categorie_id ?? ""}
            onChange={handleCategorieChange}
            data-testid="form-categorie_id"
          >
            <option value="">Fără categorie</option>
            {categorii.map((categorie) => (
              <option key={categorie.id} value={categorie.id}>{categorie.nume}</option>
            ))}
          </select>
        </label>
        <label className={styles.description}>
          Descriere
          <input
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="Descrierea endpoint-ului"
            maxLength={DESCRIPTION_MAX}
            data-testid="form-description"
          />
        </label>
        {showStatus && (
          <label className={styles.checkbox}>
            <input
              type="checkbox"
              checked={form.documented}
              onChange={(event) => setForm((previous) => ({ ...previous, documented: event.target.checked }))}
              data-testid="form-documented"
            />
            Documentat
          </label>
        )}
      </div>
      {error && <p className="error" id="endpoint-form-error" role="alert" data-testid="form-error">{error}</p>}
      <button className="btn btn-primary" type="submit" disabled={submitting} data-testid="form-submit">
        {submitting ? "Se salvează..." : submitLabel}
      </button>
    </form>
  );
}
