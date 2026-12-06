const API = "/api/v1";

function errorMessage(body) {
  if (body && body.detail) return body.detail;
  if (body && typeof body === "object") {
    const parts = Object.entries(body).map(
      ([field, msgs]) => `${field}: ${[].concat(msgs).join(" ")}`
    );
    if (parts.length) return parts.join(" | ");
  }
  return "Something went wrong";
}

async function api(path, options = {}) {
  const token = localStorage.getItem("access");
  const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${API}${path}`, { ...options, headers });
  if (res.status === 401 && token) {
    localStorage.removeItem("access");
    window.location.href = `/login/?next=${location.pathname}`;
    return;
  }
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(errorMessage(body));
  }
  return res.status === 204 ? null : res.json();
}