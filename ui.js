/* IUN Rent-Holiday — UI primitives: icons, toasts, modals, formatters */
(function () {
  const IUN = (window.IUN = window.IUN || {});
  const { t } = IUN.i18n;

  const P = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9 21v-6h6v6"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    pin: '<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/>',
    users: '<path d="M16 20v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 20v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.7-7.5 1.1-1.1a5.5 5.5 0 0 0 0-7.8Z"/>',
    star: '<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1L12 2Z"/>',
    waves: '<path d="M2 6c2 0 2 2 5 2s3-2 5-2 2 2 5 2 3-2 5-2"/><path d="M2 12c2 0 2 2 5 2s3-2 5-2 2 2 5 2 3-2 5-2"/><path d="M2 18c2 0 2 2 5 2s3-2 5-2 2 2 5 2 3-2 5-2"/>',
    flame: '<path d="M12 22c4 0 7-2.8 7-6.5 0-4.5-4-6-4-10.5 0 0-3 1.5-3 5 0 1.5-1 2-1.5 1C9.5 10 9 8 9 8c-2 2-4 4.3-4 7.5C5 19.2 8 22 12 22Z"/>',
    circleDot: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.5"/>',
    utensils: '<path d="M4 3v7a3 3 0 0 0 6 0V3M7 3v18M17 3c-2 2-3 5-3 9h6c0-4-1-7-3-9ZM17 12v9"/>',
    wifi: '<path d="M2 8.5a15 15 0 0 1 20 0M5 12a10 10 0 0 1 14 0M8.5 15.5a5 5 0 0 1 7 0"/><circle cx="12" cy="19" r="1"/>',
    wind: '<path d="M3 8h11a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h8"/>',
    car: '<path d="M5 17h14M4 17v-4l2-5h12l2 5v4M4 17v2M20 17v2"/><circle cx="7.5" cy="17" r="1.5"/><circle cx="16.5" cy="17" r="1.5"/><path d="M6 12h12"/>',
    baby: '<circle cx="12" cy="8" r="4"/><path d="M9 9h.01M15 9h.01M10 12c1 1 3 1 4 0M5 21c0-4 3-6 7-6s7 2 7 6"/>',
    droplets: '<path d="M12 2s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11Z"/>',
    trees: '<path d="M12 2 7 9h3l-4 6h4l-3 4h10l-3-4h4l-4-6h3L12 2ZM12 19v3"/>',
    cookingPot: '<path d="M4 10h16v6a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-6ZM2 10h20M8 4v3M12 4v3M16 4v3"/>',
    tv: '<rect x="3" y="5" width="18" height="13" rx="2"/><path d="M8 21h8M12 18v3"/>',
    dumbbell: '<path d="M3 9v6M6 7v10M18 7v10M21 9v6M6 12h12"/>',
    mountain: '<path d="m2 20 7-12 4 6 2-3 7 9H2Z"/>',
    bath: '<path d="M4 12h16v3a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4v-3ZM6 12V6a2 2 0 0 1 4 0M9 19l-1 2M16 19l1 2"/>',
    left: '<path d="m15 18-6-6 6-6"/>',
    right: '<path d="m9 18 6-6-6-6"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    arrowRight: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
    arrowLeft: '<path d="M20 12H4m6 6-6-6 6-6"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.5-6 8-6s8 2 8 6"/>',
    message: '<path d="M21 12a8 8 0 0 1-8 8H7l-4 2 1.2-4.5A8 8 0 1 1 21 12Z"/>',
    send: '<path d="m22 2-7 20-4-9-9-4 20-7Z"/><path d="M22 2 11 13"/>',
    check: '<path d="m5 12 5 5L20 7"/>',
    checkCircle: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
    shield: '<path d="M12 22s8-3.5 8-10V5l-8-3-8 3v7c0 6.5 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/>',
    sparkles: '<path d="m12 3 1.7 4.3L18 9l-4.3 1.7L12 15l-1.7-4.3L6 9l4.3-1.7L12 3ZM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15ZM5 13l.7 1.8L7.5 15l-1.8.7L5 17l-.7-1.3L2.5 15l1.8-.2L5 13Z"/>',
    phone: '<path d="M6 3h4l2 5-2.5 1.5a12 12 0 0 0 5 5L16 12l5 2v4a2 2 0 0 1-2 2C10 20 4 14 4 5a2 2 0 0 1 2-2Z"/>',
    telegram: '<path d="m21 4-3 15-4.5-3-3 2-1-3.5L4 12l17-8ZM9 14l8-6-6 7-1-1Z"/>',
    whatsapp: '<path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.7-1.2A9 9 0 1 0 12 3Z"/><path d="M9 8c0 4 2 6 6 6l1-2-2-1-1 1c-1.5-.6-2.5-1.6-3-3l1-1-1-2H9Z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16v4ZM14 6l4 4"/>',
    filter: '<path d="M3 5h18l-7 8v6l-4 2v-8L3 5Z"/>',
    grid: '<rect x="3" y="3" width="8" height="8" rx="1"/><rect x="13" y="3" width="8" height="8" rx="1"/><rect x="3" y="13" width="8" height="8" rx="1"/><rect x="13" y="13" width="8" height="8" rx="1"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    logout: '<path d="M10 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h5M14 16l4-4-4-4M18 12H9"/>',
    login: '<path d="M14 4h5a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-5M10 16l-4-4 4-4M6 12h9"/>',
    trending: '<path d="m3 17 6-6 4 4 8-8M15 7h6v6"/>',
    wallet: '<rect x="3" y="6" width="18" height="14" rx="2"/><path d="M3 10h18M16 15h2"/>',
    card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',
    share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 10.5 6.8-4M8.6 13.5l6.8 4"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
    eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    sliders: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
    award: '<circle cx="12" cy="9" r="6"/><path d="m8.5 14-1.5 7 5-3 5 3-1.5-7"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9 2 2-3 3 2 2-3 3-2-2-3 3"/>',
    camera: '<path d="M3 8h4l2-3h6l2 3h4v12H3V8Z"/><circle cx="12" cy="14" r="4"/>',
    video: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3"/>',
    bot: '<rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 4v4M9 4h6"/><circle cx="9" cy="14" r="1"/><circle cx="15" cy="14" r="1"/><path d="M9 17h6"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4 4l1.5 1.5M18.5 18.5 20 20M2 12h2M20 12h2M4 20l1.5-1.5M18.5 5.5 20 4"/>',
    snowflake: '<path d="M12 2v20M4 6l16 12M20 6 4 18M12 6l3-2M12 6 9 4M12 18l3 2M12 18l-3 2"/>',
    lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    building: '<rect x="4" y="3" width="16" height="18" rx="1"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2M10 21v-3h4v3"/>',
    percent: '<path d="M19 5 5 19"/><circle cx="7.5" cy="7.5" r="2.5"/><circle cx="16.5" cy="16.5" r="2.5"/>',
    refresh: '<path d="M20 11a8 8 0 0 0-14-5L4 8M4 4v4h4M4 13a8 8 0 0 0 14 5l2-2M20 20v-4h-4"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="m3 17 5-5 4 4 3-3 6 6"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="m15 9-2 4-4 2 2-4 4-2Z"/>',
    coffee: '<path d="M4 8h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V8ZM17 9h2a2 2 0 0 1 0 4h-2M3 22h16"/>',
    gift: '<rect x="3" y="8" width="18" height="4"/><path d="M5 12v9h14v-9M12 8v13M12 8S9 3 7 5s2 3 5 3ZM12 8s3-5 5-3-2 3-5 3Z"/>',
    headset: '<path d="M4 13v-2a8 8 0 0 1 16 0v2M4 13h3v6H5a1 1 0 0 1-1-1v-5ZM20 13h-3v6h2a1 1 0 0 0 1-1v-5ZM17 19c0 2-2 3-5 3"/>',
  };

  function icon(name, size, cls) {
    let key = name;
    if (!P[key] && name) {
      const lower = String(name).toLowerCase();
      key = Object.keys(P).find((k) => k.toLowerCase() === lower);
      if (!key && lower === "utensilscrossed") key = "utensils";
    }
    const body = P[key] || P.home;
    return '<svg class="icon ' + (cls || "") + '" width="' + (size || 20) + '" height="' + (size || 20) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + "</svg>";
  }

  function esc(str) {
    return String(str == null ? "" : str).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  }

  const FALLBACK =
    "data:image/svg+xml;charset=utf-8," +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f2efec"/><stop offset="1" stop-color="#d8d2cd"/></linearGradient></defs><rect width="1200" height="800" fill="url(#g)"/><text x="600" y="420" font-family="Georgia,serif" font-size="120" fill="#6b1d2b" text-anchor="middle" opacity=".45">IUN</text></svg>'
    );

  function imgError(el) {
    if (el.src !== FALLBACK) el.src = FALLBACK;
  }

  function img(src, alt, cls, eager) {
    return '<img class="' + (cls || "") + '" src="' + esc(src || FALLBACK) + '" alt="' + esc(alt || "") + '" loading="' + (eager ? "eager" : "lazy") + '" onerror="IUN.ui.imgError(this)">';
  }

  function stars(rating, size) {
    const r = Math.round(rating || 0);
    let out = '<span class="stars" aria-label="' + rating + '">';
    for (let i = 1; i <= 5; i++) out += '<span class="' + (i <= r ? "on" : "") + '">' + icon("star", size || 14) + "</span>";
    return out + "</span>";
  }

  function toast(message, type) {
    const root = document.getElementById("toast-root");
    if (!root) return;
    const el = document.createElement("div");
    el.className = "toast " + (type || "success");
    el.innerHTML = icon(type === "error" ? "info" : "checkCircle", 18) + "<span>" + esc(message) + "</span>";
    root.appendChild(el);
    requestAnimationFrame(() => el.classList.add("show"));
    setTimeout(() => {
      el.classList.remove("show");
      setTimeout(() => el.remove(), 300);
    }, 3400);
  }

  let modalCleanup = null;

  function openModal(html, opts) {
    closeModal();
    const root = document.getElementById("modal-root");
    const options = opts || {};
    root.innerHTML =
      '<div class="modal-backdrop" id="modalBackdrop"><div class="modal ' + (options.wide ? "modal-wide" : "") + (options.sheet ? "modal-sheet" : "") + '" role="dialog" aria-modal="true">' + html + "</div></div>";
    document.body.classList.add("modal-open");
    const backdrop = document.getElementById("modalBackdrop");
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop && options.dismissible !== false) closeModal();
    });
    root.querySelectorAll("[data-close-modal]").forEach((btn) => btn.addEventListener("click", closeModal));
    modalCleanup = () => {
      root.innerHTML = "";
      document.body.classList.remove("modal-open");
    };
    const first = root.querySelector("input, button, textarea, select");
    if (first && !options.noFocus) setTimeout(() => first.focus(), 60);
    return closeModal;
  }

  function closeModal() {
    if (modalCleanup) {
      modalCleanup();
      modalCleanup = null;
    }
  }

  function confirmModal(title, text, onYes, yesLabel) {
    openModal(
      '<div class="modal-head"><h3>' + esc(title) + "</h3></div>" +
        '<div class="modal-body"><p class="muted">' + esc(text) + "</p></div>" +
        '<div class="modal-actions"><button class="btn btn-ghost" data-close-modal>' + esc(t("cancel")) + "</button>" +
        '<button class="btn btn-dark" id="confirmYes">' + esc(yesLabel || t("apply")) + "</button></div>"
    );
    document.getElementById("confirmYes").addEventListener("click", () => {
      closeModal();
      onYes();
    });
  }

  function amenityIcon(amenity, size) {
    return icon(amenity.icon || "home", size || 18);
  }

  function statusBadge(status) {
    const map = {
      pending: ["ownStatusPending", "warn"],
      approved: ["ownStatusApproved", "ok"],
      rejected: ["ownStatusRejected", "bad"],
    };
    const item = map[status] || map.pending;
    return '<span class="status-badge ' + item[1] + '">' + esc(t(item[0])) + "</span>";
  }

  function emptyState(title, text, actionHtml) {
    return '<div class="empty-state"><div class="empty-icon">' + icon("home", 34) + "</div><h3>" + esc(title) + "</h3><p>" + esc(text) + "</p>" + (actionHtml || "") + "</div>";
  }

  IUN.ui = { P, icon, esc, FALLBACK, imgError, img, stars, toast, openModal, closeModal, confirmModal, amenityIcon, statusBadge, emptyState };
})();
