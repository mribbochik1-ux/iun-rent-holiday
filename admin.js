/* IUN Rent-Holiday — separate secured admin console (admin.html) */
(function () {
  const IUN = (window.IUN = window.IUN || {});
  const { t, getLang, ORDER, LANG_NAMES, setLang } = IUN.i18n;
  const { icon, esc, toast, closeModal, confirmModal } = IUN.ui;
  const S = IUN.store;
  const P = IUN.pages;

  const ADMIN_KEY = "iun_admin_auth";
  const TOKEN_KEY = "iun_admin_token";
  const USER_KEY = "iun_admin_user";

  const token = () => sessionStorage.getItem(TOKEN_KEY) || "";
  const adminUser = () => {
    try {
      return JSON.parse(sessionStorage.getItem(USER_KEY) || "null");
    } catch {
      return null;
    }
  };
  const authed = () => sessionStorage.getItem(ADMIN_KEY) === "1" && !!token();

  function logout() {
    sessionStorage.removeItem(ADMIN_KEY);
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);
    P.setAdminListings(null);
  }

  async function loadListings() {
    const list = await IUN.remote.adminListings(token());
    P.setAdminListings(list);
    return list;
  }

  async function modStatus(id, status) {
    const me = adminUser();
    try {
      await IUN.remote.adminSetStatus(token(), id, status, me && me.id);
      await loadListings();
      toast(t(status === "approved" ? "toastApproved" : "toastRejected"));
      P.renderAdmin();
    } catch (e) {
      if (e.status === 401) {
        logout();
        renderGate();
        toast(t("adminLoginError"), "error");
        return;
      }
      console.warn("Moderation failed:", e.message);
      toast(t("toastActionError"), "error");
    }
  }

  function langOptions() {
    return ORDER.map(
      (l) => '<option value="' + l + '"' + (l === getLang() ? " selected" : "") + ">" + LANG_NAMES[l] + "</option>"
    ).join("");
  }

  function topBar() {
    return (
      '<header class="admin-top"><div class="container admin-top-inner">' +
      '<a class="brand" href="index.html"><img class="brand-icon" src="logo-mark.svg" alt="" width="38" height="38"><span class="brand-mark">IUN</span><span class="brand-sub">RENT · HOLIDAY</span></a>' +
      '<div class="admin-top-actions">' +
      '<label class="lang-wrap">' + icon("globe", 16) +
      '<select id="adminLang" class="lang-select" aria-label="Language">' + langOptions() + "</select></label>" +
      '<span class="admin-secure-badge">' + icon("shield", 14) + esc(t("adminSecureNote")) + "</span>" +
      '<a class="btn btn-outline btn-sm" href="index.html">' + icon("arrowLeft", 15) + esc(t("adminBackSite")) + "</a>" +
      (authed()
        ? '<button class="btn btn-dark btn-sm" data-action="admin-logout">' + icon("logout", 15) + esc(t("navLogout")) + "</button>"
        : "") +
      "</div></div></header>"
    );
  }

  function footer() {
    return '<footer class="admin-footer"><div class="container">© 2026 IUN Rent-Holiday · ' + esc(t("adminPanelLabel")) + "</div></footer>";
  }

  function shell() {
    document.getElementById("adminHeader").innerHTML = topBar();
    document.getElementById("adminFooter").innerHTML = footer();
    document.documentElement.lang = getLang();
  }

  function renderGate() {
    shell();
    document.getElementById("main").innerHTML =
      '<section class="admin-auth"><div class="admin-auth-card">' +
      '<img class="admin-auth-logo" src="logo.svg" alt="IUN Rent-Holiday" width="60" height="60">' +
      '<div class="eyebrow">' + esc(t("adminLoginEyebrow")) + "</div>" +
      "<h1>" + esc(t("adminLoginTitle")) + "</h1>" +
      '<p class="muted">' + esc(t("adminLoginSubtitle")) + "</p>" +
      '<form id="adminLoginForm" class="admin-auth-form" autocomplete="on">' +
      '<label class="field">' + esc(t("adminLoginUser")) +
      '<input class="input" id="adminUser" name="user" type="email" autocomplete="username" required placeholder="admin@iun.uz"></label>' +
      '<label class="field">' + esc(t("adminLoginPass")) +
      '<input class="input" id="adminPass" name="password" type="password" autocomplete="current-password" required placeholder="••••••••"></label>' +
      '<button class="btn btn-burgundy btn-block" type="submit">' + icon("lock", 16) + esc(t("adminLoginBtn")) + "</button>" +
      "</form>" +
      '<div class="admin-auth-divider"></div>' +
      '<a class="admin-back-link" href="index.html">' + icon("arrowLeft", 15) + esc(t("adminBackSite")) + "</a>" +
      "</div></section>";
    document.title = t("adminLoginTitle") + " — IUN";
    const form = document.getElementById("adminLoginForm");
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const user = document.getElementById("adminUser").value.trim();
      const pass = document.getElementById("adminPass").value;
      const submit = form.querySelector('button[type="submit"]');
      if (submit) submit.disabled = true;
      try {
        const session = await IUN.remote.adminLogin(user, pass);
        sessionStorage.setItem(TOKEN_KEY, session.token);
        sessionStorage.setItem(USER_KEY, JSON.stringify(session.user));
        sessionStorage.setItem(ADMIN_KEY, "1");
        await loadListings();
        renderPanel();
        P.setAdminTab("listings");
        toast(t("adminSecureNote"));
      } catch (err) {
        toast(t("adminLoginError"), "error");
      } finally {
        if (submit) submit.disabled = false;
      }
    });
  }

  function renderPanel() {
    shell();
    P.admin();
    document.title = t("adminPanelLabel") + " — IUN";
  }

  async function render() {
    if (!authed()) {
      renderGate();
      return;
    }
    try {
      await loadListings();
      renderPanel();
    } catch (e) {
      if (e.status === 401) {
        logout();
        renderGate();
        return;
      }
      console.warn("Admin listings load failed:", e.message);
      renderPanel();
    }
  }

  document.addEventListener("click", (e) => {
    const actionEl = e.target.closest("[data-action]");
    if (actionEl) {
      const action = actionEl.dataset.action;
      const id = actionEl.dataset.id;
      switch (action) {
        case "admin-logout":
          logout();
          renderGate();
          toast(t("toastLoggedOut"));
          return;
        case "admin-tab":
          P.setAdminTab(actionEl.dataset.tab);
          return;
        case "approve-listing":
          if (IUN.remote && IUN.remote.adminSetStatus && token()) {
            modStatus(id, "approved");
          } else {
            S.setListingStatus(id, "approved");
            toast(t("toastApproved"));
            P.renderAdmin();
          }
          return;
        case "reject-listing":
          if (IUN.remote && IUN.remote.adminSetStatus && token()) {
            modStatus(id, "rejected");
          } else {
            S.setListingStatus(id, "rejected");
            toast(t("toastRejected"));
            P.renderAdmin();
          }
          return;
        case "block-user":
          confirmModal(t("admBlock"), "", () => {
            S.blockUser(id);
            P.renderAdmin();
          });
          return;
        case "amenity-modal":
          P.amenityModal();
          return;
        case "delete-amenity":
          confirmModal(t("admDelete"), "", () => {
            S.deleteAmenity(id);
            toast(t("toastDeleted"));
            P.renderAdmin();
          });
          return;
        default:
          break;
      }
    }

    const linkEl = e.target.closest("[data-link]");
    if (linkEl) {
      e.preventDefault();
      const href = linkEl.dataset.link || linkEl.getAttribute("href") || "";
      if (href.startsWith("#/")) window.open("index.html" + href, "_blank", "noopener");
      else if (href) location.href = href;
    }
  });

  document.addEventListener("change", (e) => {
    const el = e.target;
    if (el.id === "adminLang") {
      setLang(el.value);
      render();
      return;
    }
    if (el.dataset.userRole) {
      S.setUserRole(el.dataset.userRole, el.value);
      P.renderAdmin();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });

  S.load();
  render();
})();
