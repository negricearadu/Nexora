export const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3001";

const TOKEN_KEY = "nexora_token";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

let onUnauthorized = () => {};

export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler;
}

async function request(path, options = {}) {
  const token = getToken();
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  if (!response.ok) {
    let message = `Eroare server: ${response.status}`;
    if ((response.headers.get("content-type") || "").includes("application/json")) {
      const data = await response.json();
      if (typeof data.error === "string" && data.error) message = data.error;
    }
    if (response.status === 401 && token && !path.startsWith("/auth/")) {
      onUnauthorized();
    }
    throw new Error(message);
  }

  return response.status === 204 ? null : response.json();
}

export function login(email, parola) {
  return request("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, parola }),
  });
}

export function register(nume, email, parola) {
  return request("/auth/register", {
    method: "POST",
    body: JSON.stringify({ nume, email, parola }),
  });
}

export function fetchMe() {
  return request("/auth/me");
}

export function fetchEndpoints() {
  return request("/endpoints");
}

export function fetchEndpoint(id) {
  return request(`/endpoints/${id}`);
}

export function createEndpoint(endpoint) {
  return request("/endpoints", {
    method: "POST",
    body: JSON.stringify(endpoint),
  });
}

export function updateEndpoint(id, changes) {
  return request(`/endpoints/${id}`, {
    method: "PATCH",
    body: JSON.stringify(changes),
  });
}

export function deleteEndpoint(id) {
  return request(`/endpoints/${id}`, { method: "DELETE" });
}

export function fetchCategorii() {
  return request("/categorii");
}
