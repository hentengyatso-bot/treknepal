const form = document.getElementById("register-form");
const errorBox = document.getElementById("register-error");

function safeNext() {
  const next = new URLSearchParams(location.search).get("next");
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/";
}

// keep the "next" page when switching between login and register
document.getElementById("login-link").href = "/login/" + location.search;

function showError(message) {
  errorBox.innerHTML = `<div class="alert alert-danger">${escapeHtml(message)}</div>`;
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const btn = form.querySelector("button[type=submit]");
  const username = document.getElementById("username").value.trim();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;
  const password2 = document.getElementById("password2").value;
  errorBox.innerHTML = "";

  if (password !== password2) {
    showError("The two passwords do not match.");
    return;
  }

  btn.disabled = true;
  btn.textContent = "Creating account...";
  localStorage.removeItem("access");
  localStorage.removeItem("refresh");
  localStorage.removeItem("username");

  try {
    await api("/auth/register/", {
      method: "POST",
      body: JSON.stringify({ username, email, password, password2 }),
    });
    // log the new user in straight away
    const data = await api("/auth/token/", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    });
    localStorage.setItem("access", data.access);
    localStorage.setItem("refresh", data.refresh);
    localStorage.setItem("username", username);
    window.location.href = safeNext();
  } catch (err) {
    showError(err.message);
    btn.disabled = false;
    btn.textContent = "Create account";
  }
});