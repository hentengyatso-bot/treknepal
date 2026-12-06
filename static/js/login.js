const form = document.getElementById("login-form");
const errorBox = document.getElementById("login-error");

// Only follow "next" if it is a path on this site, never another website
function safeNext() {
  const next = new URLSearchParams(location.search).get("next");
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/";
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const btn = form.querySelector("button[type=submit]");
  btn.disabled = true;
  btn.textContent = "Logging in...";
  errorBox.innerHTML = "";
  document.getElementById("register-link").href = "/register/" + location.search;

  // Clear any old or expired login first
  localStorage.removeItem("access");
  localStorage.removeItem("refresh");
  localStorage.removeItem("username");

  try {
    const username = document.getElementById("username").value.trim();
    const data = await api("/auth/token/", {
      method: "POST",
      body: JSON.stringify({
        username,
        password: document.getElementById("password").value,
      }),
    });
    localStorage.setItem("access", data.access);
    localStorage.setItem("refresh", data.refresh);
    localStorage.setItem("username", username);
    window.location.href = safeNext();
  } catch (err) {
    errorBox.innerHTML = `<div class="alert alert-danger">${escapeHtml(err.message)}</div>`;
    btn.disabled = false;
    btn.textContent = "Log in";
  }
});