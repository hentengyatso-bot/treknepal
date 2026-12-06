const state = { page: 1, pageSize: 9 };
const BADGES = { easy: "success", moderate: "warning", hard: "danger" };

function buildQuery() {
  const params = new URLSearchParams();
  const search = document.getElementById("search").value.trim();
  const difficulty = document.getElementById("difficulty").value;
  const ordering = document.getElementById("ordering").value;
  const region = document.getElementById("region").value;
  if (region) params.set("region", region);
  if (search) params.set("search", search);
  if (difficulty) params.set("difficulty", difficulty);
  
  if (ordering) params.set("ordering", ordering);
  params.set("page", state.page);
  return params.toString();
}

function trekCard(t) {
  return `
    <div class="col-md-6 col-lg-4">
      <a href="/treks/${t.slug}/" class="text-decoration-none text-dark">
        <div class="card h-100 shadow-sm">
          ${coverHtml(t.cover_image, t.name)}
          <div class="card-body">
            <h5 class="card-title">${escapeHtml(t.name)}</h5>
            <p class="mb-2">${renderStars(t.average_rating)}
              <small class="text-muted">(${t.review_count})</small></p>
            <span class="badge text-bg-${BADGES[t.difficulty] || "secondary"}">${escapeHtml(t.difficulty)}</span>
            <p class="text-muted small mt-2 mb-0">
              ${escapeHtml(t.region)} · ${t.duration_days} days · ${t.max_altitude_m} m
            </p>
          </div>
        </div>
      </a>
    </div>`;
}

function renderPagination(count) {
  const nav = document.getElementById("pagination");
  const totalPages = Math.ceil(count / state.pageSize);
  if (totalPages <= 1) {
    nav.innerHTML = "";
    return;
  }
  let items = `<li class="page-item ${state.page === 1 ? "disabled" : ""}">
    <button class="page-link" data-page="${state.page - 1}">Previous</button></li>`;
  for (let i = 1; i <= totalPages; i++) {
    items += `<li class="page-item ${i === state.page ? "active" : ""}">
      <button class="page-link" data-page="${i}">${i}</button></li>`;
  }
  items += `<li class="page-item ${state.page === totalPages ? "disabled" : ""}">
    <button class="page-link" data-page="${state.page + 1}">Next</button></li>`;
  nav.innerHTML = `<ul class="pagination justify-content-center">${items}</ul>`;
}

async function loadTreks() {
  const box = document.getElementById("trek-list");
  box.innerHTML = '<div class="text-center py-5"><div class="spinner-border"></div></div>';
  try {
    const data = await api(`/treks/?${buildQuery()}`);
    if (state.page === 1) state.pageSize = data.results.length || 9;
    if (!data.results.length) {
      box.innerHTML = '<p class="text-muted text-center py-4">No treks match your search.</p>';
      document.getElementById("pagination").innerHTML = "";
      return;
    }
    box.innerHTML = data.results.map(trekCard).join("");
    renderPagination(data.count);
  } catch (err) {
    box.innerHTML = `<div class="alert alert-danger">${escapeHtml(err.message)}</div>`;
  }
}

function resetAndLoad() {
  state.page = 1;
  loadTreks();
}

let searchTimer;
document.getElementById("search").addEventListener("input", () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(resetAndLoad, 300);
});
document.getElementById("difficulty").addEventListener("change", resetAndLoad);
document.getElementById("ordering").addEventListener("change", resetAndLoad);

document.getElementById("pagination").addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-page]");
  if (!btn) return;
  state.page = Number(btn.dataset.page);
  loadTreks();
  window.scrollTo({ top: 0, behavior: "smooth" });
});
document.getElementById("region").addEventListener("change", resetAndLoad);
loadTreks();
loadRegions();



async function loadRegions() {
  const select = document.getElementById("region");
  const regions = new Set();
  try {
    let url = "/treks/";
    while (url) {
      const data = await api(url);
      data.results.forEach(t => regions.add(t.region));
      url = data.next ? data.next.replace(/^.*\/api\/v1/, "") : null;
    }
  } catch (err) {
    return; // the trek list itself will show an error message
  }
  [...regions].sort().forEach(r => {
    select.insertAdjacentHTML("beforeend",
      `<option value="${escapeHtml(r)}">${escapeHtml(r)}</option>`);
  });
}