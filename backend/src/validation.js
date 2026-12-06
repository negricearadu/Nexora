// Validare pe server: datele de la client nu sunt niciodată de încredere.
// Valorile din METHODS trebuie să fie identice cu ENUM-ul din database/schema.sql
// și cu frontend/src/constants.js.
export const METHODS = ["GET", "POST", "PUT", "DELETE"];
const PATH_MAX = 120;
const DESCRIPTION_MAX = 255;

// Id-urile din adresă vin ca text; se acceptă doar numere întregi pozitive
export function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

// partial = true pentru PATCH (se verifică doar câmpurile trimise)
export function validateEndpoint(body, { partial = false } = {}) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { errors: ["Corpul cererii trebuie să fie un obiect JSON"], data: {} };
  }

  const errors = [];
  const data = {};
  const shouldValidate = (field) => !partial || Object.hasOwn(body, field);

  if (shouldValidate("path")) {
    if (typeof body.path !== "string" || body.path.trim() === "") {
      errors.push("Calea endpoint-ului este obligatorie");
    } else if (body.path.trim().length > PATH_MAX) {
      errors.push(`Calea nu poate avea mai mult de ${PATH_MAX} de caractere`);
    } else {
      data.path = body.path.trim();
    }
  }

  if (shouldValidate("method")) {
    const method = body.method ?? "GET";
    if (!METHODS.includes(method)) {
      errors.push(`Metoda trebuie să fie una dintre: ${METHODS.join(", ")}`);
    } else {
      data.method = method;
    }
  }

  if (Object.hasOwn(body, "description")) {
    if (typeof body.description !== "string") {
      errors.push("Descrierea trebuie să fie text");
    } else if (body.description.trim().length > DESCRIPTION_MAX) {
      errors.push(`Descrierea nu poate avea mai mult de ${DESCRIPTION_MAX} de caractere`);
    } else {
      data.description = body.description.trim();
    }
  } else if (!partial) {
    data.description = "";
  }

  if (Object.hasOwn(body, "documented")) {
    if (typeof body.documented !== "boolean") {
      errors.push("Starea documentării trebuie să fie booleană");
    } else {
      data.documented = body.documented;
    }
  } else if (!partial) {
    data.documented = false;
  }

  // null sau lipsă înseamnă fără categorie
  if (shouldValidate("categorie_id")) {
    const categorieId = body.categorie_id ?? null;
    if (categorieId !== null && (!Number.isInteger(categorieId) || categorieId <= 0)) {
      errors.push("categorie_id trebuie să fie un id valid sau null");
    } else {
      data.categorie_id = categorieId;
    }
  }

  return { errors, data };
}
