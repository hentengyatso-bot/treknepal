const slug = document.getElementById("app").dataset.slug;
const BADGES = { easy: "success", moderate: "warning", hard: "danger" };

async function loadTrek() {
  const box = document.getElementById("trek-info");
  try {
    const t = await api(`/treks/${slug}/`);
    document.title = `${t.name} - TrekNepal`;
    const rating = t.average_rating
      ? `${renderStars(t.average_rating)} <span class="ms-1">${t.average_rating.toFixed(1)}</span>
         <small class="text-muted">(${t.review_count} reviews)</small>`
      : '<span class="text-muted">No reviews yet</span>';
    box.innerHTML = `
      <div class="row g-4">
        <div class="col-lg-7">
          ${t.cover_image
            ? `<img src="${escapeHtml(t.cover_image)}" class="img-fluid rounded w-100" alt="${escapeHtml(t.name)}" style="max-height:420px;object-fit:cover">`
            : `<div class="bg-secondary-subtle rounded d-flex align-items-center justify-content-center" style="height:320px"><i class="bi bi-image fs-1 text-secondary"></i></div>`}
        </div>
        <div class="col-lg-5">
          <h1>${escapeHtml(t.name)}</h1>
          <p class="mb-2">${rating}</p>
          <span class="badge text-bg-${BADGES[t.difficulty] || "secondary"} mb-3">${escapeHtml(t.difficulty)}</span>
          <ul class="list-unstyled">
            <li><i class="bi bi-geo-alt"></i> <strong>Region:</strong> ${escapeHtml(t.region)}</li>
            <li><i class="bi bi-calendar3"></i> <strong>Duration:</strong> ${t.duration_days} days</li>
            <li><i class="bi bi-graph-up"></i> <strong>Max altitude:</strong> ${t.max_altitude_m} m</li>
            <li><i class="bi bi-sun"></i> <strong>Best season:</strong> ${escapeHtml(t.best_season)}</li>
          </ul>
        </div>
      </div>
      <p class="mt-4" style="white-space:pre-line">${escapeHtml(t.description)}</p>`;
    return true;
  } catch (err) {
    box.innerHTML = `<div class="alert alert-danger">${escapeHtml(err.message)}
      <a href="/treks/" class="alert-link">Back to all treks</a></div>`;
    return false;
  }
}

function reviewHtml(r) {
  const mine = r.user === localStorage.getItem("username");
  return `
    <div class="card mb-3">
      <div class="card-body">
        <div class="d-flex justify-content-between">
          <div>
            <strong>${escapeHtml(r.user)}</strong>
            <span class="ms-2">${renderStars(r.rating)}</span>
          </div>
          <small class="text-muted">${new Date(r.created_at).toLocaleDateString()}</small>
        </div>
        ${r.comment ? `<p class="mb-0 mt-2">${escapeHtml(r.comment)}</p>` : ""}
        ${mine ? `<button class="btn btn-sm btn-outline-danger mt-2" data-delete="${r.id}">Delete my review</button>` : ""}
      </div>
    </div>`;
}

async function loadReviews(page = 1) {
  const list = document.getElementById("review-list");
  const more = document.getElementById("more-reviews");
  if (page === 1) {
    list.innerHTML = '<div class="text-center py-3"><div class="spinner-border spinner-border-sm"></div></div>';
  }
  try {
    const data = await api(`/treks/${slug}/reviews/?page=${page}`);
    if (page === 1) {
      list.innerHTML = data.results.length
        ? ""
        : '<p class="text-muted">No reviews yet. Be the first to write one!</p>';
    }
    list.insertAdjacentHTML("beforeend", data.results.map(reviewHtml).join(""));
    more.classList.toggle("d-none", !data.next);
    more.dataset.page = page + 1;
  } catch (err) {
    list.innerHTML = `<div class="alert alert-danger">${escapeHtml(err.message)}</div>`;
  }
}

function renderReviewForm() {
  const box = document.getElementById("review-form-box");
  if (!localStorage.getItem("access")) {
    box.innerHTML = `<div class="alert alert-info mb-0">
      <a href="/login/?next=${encodeURIComponent(location.pathname)}" class="alert-link">Log in</a>
      to write a review.</div>`;
    return;
  }
  box.innerHTML = `
    <form id="review-form" class="card card-body">
      <h5>Write a review</h5>
      <div id="review-error"></div>
      <div class="mb-2">
        <label for="rating" class="form-label">Rating</label>
        <select id="rating" class="form-select w-auto" required>
          <option value="5">5 - Excellent</option>
          <option value="4">4 - Good</option>
          <option value="3">3 - Okay</option>
          <option value="2">2 - Poor</option>
          <option value="1">1 - Terrible</option>
        </select>
      </div>
      <div class="mb-2">
        <label for="comment" class="form-label">Comment (optional)</label>
        <textarea id="comment" class="form-control" rows="3"></textarea>
      </div>
      <button type="submit" class="btn btn-primary align-self-start">Submit review</button>
    </form>`;

  document.getElementById("review-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = e.target.querySelector("button");
    const errorBox = document.getElementById("review-error");
    btn.disabled = true;
    errorBox.innerHTML = "";
    try {
      await api(`/treks/${slug}/reviews/`, {
        method: "POST",
        body: JSON.stringify({
          rating: Number(document.getElementById("rating").value),
          comment: document.getElementById("comment").value.trim(),
        }),
      });
      await refreshAll();
    } catch (err) {
      errorBox.innerHTML = `<div class="alert alert-danger">${escapeHtml(err.message)}</div>`;
      btn.disabled = false;
    }
  });
}

async function loadRelatedPosts() {
  try {
    const data = await api(`/posts/?trek=${slug}`);
    const posts = data.results.slice(0, 3);
    if (!posts.length) return;
    document.getElementById("related").classList.remove("d-none");
    document.getElementById("related-posts").innerHTML = posts.map(p => `
      <div class="col-md-4">
        <a href="/blog/${p.slug}/" class="text-decoration-none text-dark">
          <div class="card h-100 shadow-sm">
            ${coverHtml(p.cover_image, p.title)}
            <div class="card-body"><h5 class="card-title">${escapeHtml(p.title)}</h5></div>
          </div>
        </a>
      </div>`).join("");
  } catch (err) {
    /* related posts are optional, so fail quietly */
  }
}

async function refreshAll() {
  await loadTrek();
  renderReviewForm();
  await loadReviews(1);
}

document.getElementById("more-reviews").addEventListener("click", (e) => {
  loadReviews(Number(e.target.dataset.page));
});

document.getElementById("review-list").addEventListener("click", async (e) => {
  const btn = e.target.closest("button[data-delete]");
  if (!btn || !confirm("Delete your review?")) return;
  try {
    await api(`/reviews/${btn.dataset.delete}/`, { method: "DELETE" });
    await refreshAll();
  } catch (err) {
    alert(err.message);
  }
});

(async () => {
  if (await loadTrek()) {
    renderReviewForm();
    loadReviews(1);
    loadRelatedPosts();
  }
})();