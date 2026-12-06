const slug = document.getElementById("app").dataset.slug;

async function loadPost() {
  const box = document.getElementById("post-box");
  try {
    const p = await api(`/posts/${slug}/`);
    document.title = `${p.title} - TrekNepal`;
    document.querySelector('meta[name="description"]').content = p.body.slice(0, 150);

    const date = p.published_at ? new Date(p.published_at).toLocaleDateString() : "";
    const tags = (p.tags || "").split(",").map(t => t.trim()).filter(Boolean);

    box.innerHTML = `
      ${p.cover_image
        ? `<img src="${escapeHtml(p.cover_image)}" class="img-fluid rounded w-100 mb-4" alt="${escapeHtml(p.title)}" style="max-height:420px;object-fit:cover">`
        : ""}
      ${p.category_name ? `<span class="badge text-bg-secondary mb-2">${escapeHtml(p.category_name)}</span>` : ""}
      <h1>${escapeHtml(p.title)}</h1>
      <p class="text-muted">By ${escapeHtml(p.author)} · ${date}</p>
      ${p.trek_slug
        ? `<p><i class="bi bi-signpost-split"></i> Related trek:
           <a href="/treks/${p.trek_slug}/">${escapeHtml(p.trek_name)}</a></p>`
        : ""}
      <div class="fs-5 mt-4" style="white-space:pre-line">${escapeHtml(p.body)}</div>
      ${tags.length
        ? `<div class="mt-4">${tags.map(t => `<span class="badge text-bg-light border me-1">#${escapeHtml(t)}</span>`).join("")}</div>`
        : ""}`;
    document.getElementById("comments-section").classList.remove("d-none");
    return true;
  } catch (err) {
    box.innerHTML = `<div class="alert alert-danger">${escapeHtml(err.message)}
      <a href="/blog/" class="alert-link">Back to the blog</a></div>`;
    return false;
  }
}

function commentHtml(c) {
  const mine = c.user === localStorage.getItem("username");
  return `
    <div class="card mb-3">
      <div class="card-body">
        <div class="d-flex justify-content-between">
          <strong>${escapeHtml(c.user)}
            ${c.is_approved ? "" : '<span class="badge text-bg-warning ms-2">Pending approval</span>'}
          </strong>
          <small class="text-muted">${new Date(c.created_at).toLocaleDateString()}</small>
        </div>
        <p class="mb-0 mt-2" style="white-space:pre-line">${escapeHtml(c.body)}</p>
        ${mine ? `<button class="btn btn-sm btn-outline-danger mt-2" data-delete="${c.id}">Delete my comment</button>` : ""}
      </div>
    </div>`;
}

async function loadComments(page = 1) {
  const list = document.getElementById("comment-list");
  const more = document.getElementById("more-comments");
  if (page === 1) {
    list.innerHTML = '<div class="text-center py-3"><div class="spinner-border spinner-border-sm"></div></div>';
  }
  try {
    const data = await api(`/posts/${slug}/comments/?page=${page}`);
    if (page === 1) {
      list.innerHTML = data.results.length
        ? ""
        : '<p class="text-muted">No comments yet. Start the conversation!</p>';
    }
    list.insertAdjacentHTML("beforeend", data.results.map(commentHtml).join(""));
    more.classList.toggle("d-none", !data.next);
    more.dataset.page = page + 1;
  } catch (err) {
    list.innerHTML = `<div class="alert alert-danger">${escapeHtml(err.message)}</div>`;
  }
}

function renderCommentForm() {
  const box = document.getElementById("comment-form-box");
  if (!localStorage.getItem("access")) {
    box.innerHTML = `<div class="alert alert-info mb-0">
      <a href="/login/?next=${encodeURIComponent(location.pathname)}" class="alert-link">Log in</a>
      to leave a comment.</div>`;
    return;
  }
  box.innerHTML = `
    <form id="comment-form" class="card card-body">
      <div id="comment-message"></div>
      <label for="comment-body" class="form-label">Your comment</label>
      <textarea id="comment-body" class="form-control mb-2" rows="3" required></textarea>
      <button type="submit" class="btn btn-primary align-self-start">Post comment</button>
    </form>`;

  document.getElementById("comment-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = e.target.querySelector("button");
    const message = document.getElementById("comment-message");
    const textarea = document.getElementById("comment-body");
    btn.disabled = true;
    message.innerHTML = "";
    try {
      await api(`/posts/${slug}/comments/`, {
        method: "POST",
        body: JSON.stringify({ body: textarea.value.trim() }),
      });
      textarea.value = "";
      message.innerHTML = `<div class="alert alert-success">
        Thanks! Your comment will appear once it has been approved.</div>`;
    } catch (err) {
      message.innerHTML = `<div class="alert alert-danger">${escapeHtml(err.message)}</div>`;
    }
    btn.disabled = false;
  });
}

document.getElementById("more-comments").addEventListener("click", (e) => {
  loadComments(Number(e.target.dataset.page));
});

document.getElementById("comment-list").addEventListener("click", async (e) => {
  const btn = e.target.closest("button[data-delete]");
  if (!btn || !confirm("Delete your comment?")) return;
  try {
    await api(`/comments/${btn.dataset.delete}/`, { method: "DELETE" });
    loadComments(1);
  } catch (err) {
    alert(err.message);
  }
});

(async () => {
  if (await loadPost()) {
    renderCommentForm();
    loadComments(1);
  }
})();