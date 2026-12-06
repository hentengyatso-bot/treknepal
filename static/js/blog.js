const state = { page: 1, pageSize: 9, category: "" };

function buildQuery() {
  const params = new URLSearchParams();
  const search = document.getElementById("search").value.trim();
  if (search) params.set("search", search);
  if (state.category) params.set("category", state.category);
  params.set("page", state.page);
  return params.toString();
}

function postCard(p) {
  const date = p.published_at ? new Date(p.published_at).toLocaleDateString() : "";
  return `
    <div class="col-md-6 col-lg-4">
      <a href="/blog/${p.slug}/" class="text-decoration-none text-dark">
        <div class="card h-100 shadow-sm">
          ${coverHtml(p.cover_image, p.title)}
          <div class="card-body">
            ${p.category_name ? `<span class="badge text-bg-secondary mb-2">${escapeHtml(p.category_name)}</span>` : ""}
            <h5 class="card-title">${escapeHtml(p.title)}</h5>
            <p class="small text-muted mb-2">
              ${escapeHtml(p.author)} · ${date} · ${p.comment_count} comments
            </p>
            <p class="card-text small mb-0">${escapeHtml(p.body.slice(0, 120))}...</p>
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

async function loadPosts() {
  const box = document.getElementById("post-list");
  box.innerHTML = '<div class="text-center py-5"><div class="spinner-border"></div></div>';
  try {
    const data = await api(`/posts/?${buildQuery()}`);
    if (state.page === 1) state.pageSize = data.results.length || 9;
    if (!data.results.length) {
      box.innerHTML = '<p class="text-muted text-center py-4">No posts found.</p>';
      document.getElementById("pagination").innerHTML = "";
      return;
    }
    box.innerHTML = data.results.map(postCard).join("");
    renderPagination(data.count);
  } catch (err) {
    box.innerHTML = `<div class="alert alert-danger">${escapeHtml(err.message)}</div>`;
  }
}

function renderCategories(categories) {
  const box = document.getElementById("categories");
  const all = [{ name: "All", slug: "" }, ...categories];
  box.innerHTML = all.map(c => `
    <button class="btn btn-sm ${c.slug === state.category ? "btn-dark" : "btn-outline-dark"}"
            data-category="${escapeHtml(c.slug)}">${escapeHtml(c.name)}</button>`).join("");
}

async function loadCategories() {
  try {
    renderCategories(await api("/categories/"));
  } catch (err) {
    /* the post list will show its own error, so fail quietly here */
  }
}

function resetAndLoad() {
  state.page = 1;
  loadPosts();
}

let searchTimer;
document.getElementById("search").addEventListener("input", () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(resetAndLoad, 300);
});

document.getElementById("categories").addEventListener("click", async (e) => {
  const btn = e.target.closest("button[data-category]");
  if (!btn) return;
  state.category = btn.dataset.category;
  // redraw the buttons so the clicked one becomes dark
  const buttons = [...document.querySelectorAll("#categories button")].map(b => ({
    name: b.textContent, slug: b.dataset.category,
  }));
  renderCategories(buttons.filter(b => b.slug !== ""));
  resetAndLoad();
});

document.getElementById("pagination").addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-page]");
  if (!btn) return;
  state.page = Number(btn.dataset.page);
  loadPosts();
  window.scrollTo({ top: 0, behavior: "smooth" });
});

loadCategories();
loadPosts();