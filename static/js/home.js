async function loadTopTreks() {
const box = document.getElementById("top-treks");
try {
    const data = await api("/treks/?ordering=-average_rating");
    const treks = data.results.slice(0, 3);
    if (!treks.length) {
    box.innerHTML = '<p class="text-muted">No treks yet.</p>';
    return;
    }
    box.innerHTML = treks.map(t => `
    <div class="col-md-4">
        <a href="/treks/${t.slug}/" class="text-decoration-none text-dark">
        <div class="card h-100 shadow-sm">
            ${coverHtml(t.cover_image, t.name)}
            <div class="card-body">
            <h5 class="card-title">${escapeHtml(t.name)}</h5>
            <p class="mb-1">${renderStars(t.average_rating)} <small class="text-muted">(${t.review_count})</small></p>
            <p class="text-muted mb-0 small">${escapeHtml(t.region)} · ${t.duration_days} days · ${escapeHtml(t.difficulty)}</p>
            </div>
        </div>
        </a>
    </div>`).join("");
} catch (err) {
    box.innerHTML = `<div class="alert alert-danger">${escapeHtml(err.message)}</div>`;
}
}

async function loadLatestPosts() {
const box = document.getElementById("latest-posts");
try {
    const data = await api("/posts/");
    const posts = data.results.slice(0, 3);
    if (!posts.length) {
    box.innerHTML = '<p class="text-muted">No posts yet.</p>';
    return;
    }
    box.innerHTML = posts.map(p => `
    <div class="col-md-4">
        <a href="/blog/${p.slug}/" class="text-decoration-none text-dark">
        <div class="card h-100 shadow-sm">
            ${coverHtml(p.cover_image, p.title)}
            <div class="card-body">
            <h5 class="card-title">${escapeHtml(p.title)}</h5>
            <p class="small text-muted mb-2">${escapeHtml(p.category_name || "")} · ${p.published_at ? new Date(p.published_at).toLocaleDateString() : ""}</p>
            <p class="card-text small">${escapeHtml(p.body.slice(0, 100))}...</p>
            </div>
        </div>
        </a>
    </div>`).join("");
} catch (err) {
    box.innerHTML = `<div class="alert alert-danger">${escapeHtml(err.message)}</div>`;
}
}

loadTopTreks();
loadLatestPosts();