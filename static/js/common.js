function escapeHtml(text) {
return String(text ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderStars(rating) {
const value = Math.round(rating || 0);
let html = "";
for (let i = 1; i <= 5; i++) {
    html += `<i class="bi ${i <= value ? "bi-star-fill" : "bi-star"} text-warning"></i>`;
}
return html;
}

function coverHtml(url, name) {
if (url) {
    return `<img src="${escapeHtml(url)}" class="card-img-top" alt="${escapeHtml(name)}" style="height:200px;object-fit:cover">`;
}
return `<div class="bg-secondary-subtle d-flex align-items-center justify-content-center" style="height:200px"><i class="bi bi-image fs-1 text-secondary"></i></div>`;
}

function renderNavAuth() {
const box = document.getElementById("auth-nav");
const token = localStorage.getItem("access");
const username = localStorage.getItem("username");
if (token && username) {
    box.innerHTML = `<span class="navbar-text me-3">${escapeHtml(username)}</span>
    <button class="btn btn-outline-light btn-sm" id="logout-btn">Logout</button>`;
    document.getElementById("logout-btn").addEventListener("click", () => {
    localStorage.removeItem("access");
    localStorage.removeItem("refresh");
    localStorage.removeItem("username");
    window.location.href = "/";
    });
} else {
    const next = encodeURIComponent(location.pathname);
    box.innerHTML = `
    <a class="btn btn-outline-light btn-sm me-2" href="/login/?next=${next}">Login</a>
    <a class="btn btn-warning btn-sm" href="/register/?next=${next}">Register</a>`;
}
}

document.addEventListener("DOMContentLoaded", renderNavAuth);