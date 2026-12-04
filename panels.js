/* IUN Rent-Holiday — account, host, admin panels and Abraham AI */
(function () {
  const IUN = (window.IUN = window.IUN || {});
  const { t, getLang } = IUN.i18n;
  const { icon, esc, img, toast, openModal, closeModal, confirmModal, amenityIcon, statusBadge, emptyState } = IUN.ui;
  const S = IUN.store;
  const P = (IUN.pages = IUN.pages || {});
  const L = IUN.data.L;
  const ADMIN_KEY = "iun_admin_auth";

  const link = (href, label, cls) => '<a class="' + (cls || "") + '" data-link="' + href + '" href="' + href + '">' + label + "</a>";
  const name = (v) => S.localName(v);
  const mount = (html) => {
    document.getElementById("main").innerHTML = html;
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  function requireAuth() {
    if (!S.state.currentUser) {
      P.authModal(() => IUN.app.render());
      return false;
    }
    return true;
  }

  function smsConfirm(onSuccess, label) {
    openModal(
      '<div class="modal-head"><div class="modal-logo">' +
      icon("lock", 24) +
      '</div><h3>' +
      esc(t("authCodeTitle")) +
      '</h3><p class="muted">' +
      esc(label || t("authCodeSent", { phone: S.state.currentUser ? S.state.currentUser.phone : "" })) +
      '</p><div class="demo-code">' +
      icon("info", 15) +
      esc(t("authDemoCode")) +
      '</div></div><div class="modal-body"><form id="smsForm"><input class="input code-input" id="smsCode" maxlength="4" inputmode="numeric" placeholder="0000"><button class="btn btn-burgundy btn-block" type="submit">' +
      esc(t("authVerify")) +
      "</button></form></div>"
    );
    document.getElementById("smsForm").addEventListener("submit", (e) => {
      e.preventDefault();
      if (document.getElementById("smsCode").value.trim() !== "1234") return toast(t("authInvalid"), "error");
      closeModal();
      onSuccess();
    });
  }

  function kpi(value, label, ico, tone) {
    return '<div class="kpi-card ' + (tone || "") + '"><div class="kpi-icon">' + icon(ico, 21) + "</div><strong>" + esc(value) + '</strong><span>' + esc(label) + "</span></div>";
  }

  function tabs(items, active, action) {
    return '<div class="panel-tabs">' + items.map((x) => '<button class="' + (active === x.id ? "active" : "") + '" data-action="' + action + '" data-tab="' + x.id + '">' + esc(x.label) + "</button>").join("") + "</div>";
  }

  function syncTabs(action, tab) {
    document.querySelectorAll('.panel-tabs [data-action="' + action + '"]').forEach((b) => {
      b.classList.toggle("active", b.dataset.tab === tab);
    });
  }

  /* ---------------- client profile ---------------- */
  let profileTab = "overview";
  P.profile = function () {
    const u = S.state.currentUser;
    if (!u) {
      mount(emptyState(t("authTitle"), t("authSubtitle"), '<button class="btn btn-dark" data-action="auth-open">' + esc(t("navLogin")) + "</button>"));
      return;
    }
    const myBookings = S.state.bookings.filter((b) => b.userId === u.id);
    const plan = S.state.planByUser[u.id] || "free";
    mount(
      '<section class="container panel-page"><div class="panel-head"><div><div class="eyebrow">' +
      esc(t("navProfile")) +
      '</h2><h1>' +
      esc(u.name) +
      '</h1><p class="muted">' +
      esc(u.phone) +
      " · " +
      esc(t("adm" + u.role.charAt(0).toUpperCase() + u.role.slice(1))) +
      "</p></div>" +
      '<button class="btn btn-outline" data-action="logout">' +
      icon("logout", 16) +
      esc(t("navLogout")) +
      "</button></div>" +
      tabs(
        [
          { id: "overview", label: t("admOverview") },
          { id: "favorites", label: t("navFavorites") },
          { id: "bookings", label: t("navBookings") },
        ],
        profileTab,
        "profile-tab"
      ) +
      '<div class="panel-body" id="profileBody"></div></section>'
    );
    P.renderProfile();
  };

  P.renderProfile = function () {
    const u = S.state.currentUser;
    if (!u) return;
    const box = document.getElementById("profileBody");
    if (!box) return;
    const myBookings = S.state.bookings.filter((b) => b.userId === u.id);
    if (profileTab === "overview") {
      const plan = S.state.planByUser[u.id] || "free";
      const planObj = IUN.data.PLANS.find((p) => p.id === plan);
      box.innerHTML =
        '<div class="kpi-grid">' +
        kpi(myBookings.length, t("admBookingsCount"), "calendar") +
        kpi(S.state.favorites.length, t("navFavorites"), "heart") +
        kpi(name(planObj.name), t("ownPlan"), "award", "kpi-burgundy") +
        '</div><div class="profile-quick">' +
        link("#/catalog", icon("search", 20) + "<span>" + esc(t("navDachas")) + "</span>", "quick-link") +
        link("#/ai", icon("sparkles", 20) + "<span>" + esc(t("navAI")) + "</span>", "quick-link") +
        link("#/owner", icon("home", 20) + "<span>" + esc(t("navHost")) + "</span>", "quick-link") +
        "</div>" +
        '<div class="panel-card"><h3>' +
        esc(t("demoMode")) +
        '</h3><p class="muted">' +
        esc(t("demoModeText")) +
        '</p><div class="role-switch role-switch-wide">' +
        ["client", "owner"].map(
          (r) => '<button data-action="preview-role" data-role="' + r + '" class="' + (u.role === r ? "active" : "") + '">' + esc(t("adm" + r.charAt(0).toUpperCase() + r.slice(1))) + "</button>"
        ).join("") +
        "</div></div>";
    } else if (profileTab === "favorites") {
      const list = S.state.favorites.map((id) => S.listingById(id)).filter(Boolean);
      box.innerHTML = list.length ? '<div class="cards-grid">' + list.map((d) => IUN.pages.dachaCard(d)).join("") + "</div>" : emptyState(t("favEmpty"), t("favEmptyText"), link("#/catalog", '<span class="btn btn-dark">' + esc(t("bookExplore")) + "</span>"));
    } else {
      box.innerHTML = myBookings.length
        ? myBookings
            .map(
              (b) =>
                '<div class="panel-card inline-card"><div><strong>' +
                esc(b.dachaName) +
                '</strong><p class="muted">' +
                S.dateShort(b.checkIn) +
                " — " +
                S.dateShort(b.checkOut) +
                "</p></div><span class=\"status-badge ok\">" +
                esc(t(b.status === "cancelled" ? "bookStatusCancelled" : "bookStatusPaid")) +
                "</span></div>"
            )
            .join("")
        : emptyState(t("bookNoTitle"), t("bookNoText"), link("#/catalog", '<span class="btn btn-dark">' + esc(t("bookExplore")) + "</span>"));
    }
  };

  /* ---------------- host panel ---------------- */
  let ownerTab = "overview";
  function myListings() {
    const u = S.state.currentUser;
    if (!u) return [];
    return S.state.listings.filter((l) => l.ownerId === u.id || (l.host && l.host.name === u.name));
  }

  P.owner = function () {
    if (!requireAuth()) return;
    mount(
      '<section class="container panel-page"><div class="panel-head"><div><div class="eyebrow">' +
      esc(t("navHost")) +
      '</div><h1>' +
      esc(t("ownTitle")) +
      '</h1><p class="muted">' +
      esc(t("ownSubtitle")) +
      '</p></div><button class="btn btn-burgundy" data-action="listing-open">' +
      icon("plus", 17) +
      esc(t("ownAdd")) +
      "</button></div>" +
      tabs(
        [
          { id: "overview", label: t("admOverview") },
          { id: "listings", label: t("ownListings") },
          { id: "calendar", label: t("ownCalendar") },
          { id: "plan", label: t("ownSubsTitle") },
        ],
        ownerTab,
        "owner-tab"
      ) +
      '<div class="panel-body" id="ownerBody"></div></section>'
    );
    P.renderOwner();
  };

  P.renderOwner = function () {
    const box = document.getElementById("ownerBody");
    if (!box) return;
    const u = S.state.currentUser;
    const listings = myListings();
    const bookings = S.state.bookings.filter((b) => listings.some((l) => l.id === b.dachaId));
    const revenue = bookings.filter((b) => b.status !== "cancelled").reduce((sum, b) => sum + (b.dueNow || 0), 0);
    const plan = S.state.planByUser[u.id] || "free";

    if (ownerTab === "overview") {
      box.innerHTML =
        '<div class="kpi-grid">' +
        kpi(listings.length, t("ownListings"), "home") +
        kpi(bookings.length, t("ownBookings"), "calendar") +
        kpi(S.money(revenue), t("admRevenue"), "wallet", "kpi-burgundy") +
        kpi(name(IUN.data.PLANS.find((p) => p.id === plan).name), t("ownPlan"), "award") +
        '</div><div class="panel-card"><div class="section-head"><h3>' +
        esc(t("ownListings")) +
        '</h3><button class="link-btn" data-action="owner-tab" data-tab="listings">' +
        esc(t("viewAll")) +
        "</button></div>" +
        (listings.length
          ? listings.slice(0, 3).map((d) => ownerListingRow(d)).join("")
          : emptyState(t("ownNoListings"), t("ownNoListingsText"), '<button class="btn btn-dark" data-action="listing-open">' + esc(t("ownAdd")) + "</button>")) +
        "</div>" +
        '<div class="panel-card"><h3>' +
        esc(t("ownPlanNote")) +
        '</h3><button class="btn btn-outline btn-sm" data-action="owner-tab" data-tab="plan">' +
        esc(t("ownSubsTitle")) +
        " " +
        icon("arrowRight", 15) +
        "</button></div>";
    } else if (ownerTab === "listings") {
      box.innerHTML = listings.length
        ? '<div class="owner-list">' + listings.map(ownerListingRow).join("") + "</div>"
        : emptyState(t("ownNoListings"), t("ownNoListingsText"), '<button class="btn btn-dark" data-action="listing-open">' + esc(t("ownAdd")) + "</button>");
    } else if (ownerTab === "calendar") {
      box.innerHTML = '<div class="panel-card"><h3>' + esc(t("ownCalendar")) + "</h3>" + ownerCalendar(listings, bookings) + "</div>";
    } else {
      box.innerHTML =
        '<div class="section-head"><div><h2>' +
        esc(t("ownSubsTitle")) +
        '</h2><p class="muted">' +
        esc(t("ownSubsSubtitle")) +
        "</p></div><span class=\"current-plan\">" +
        esc(t("ownCurrent")) +
        ": <strong>" +
        esc(name(IUN.data.PLANS.find((p) => p.id === plan).name)) +
        "</strong></span></div>" +
        '<div class="plans-grid">' +
        IUN.data.PLANS.map(
          (p) =>
            '<div class="plan-card ' +
            (p.id === plan ? "active" : "") +
            '">' +
            (p.badge ? '<span class="plan-badge">' + esc(t("ownPopular")) + "</span>" : "") +
            '<h3>' +
            esc(name(p.name)) +
            '</h3><div class="plan-price">' +
            (p.price ? esc(S.money(p.price)) + "<small>" + esc(t("ownPerMonth")) + "</small>" : esc(t("free"))) +
            "</div><ul>" +
            p.features.map((f) => "<li>" + icon("check", 15) + esc(name(f)) + "</li>").join("") +
            '</ul><button class="btn ' +
            (p.id === plan ? "btn-outline" : "btn-burgundy") +
            ' btn-block" data-action="choose-plan" data-plan="' +
            p.id +
            '"' +
            (p.id === plan ? " disabled" : "") +
            ">" +
            esc(p.id === plan ? t("ownSelected") : t("ownChoose")) +
            "</button></div>"
        ).join("") +
        "</div>";
    }
  };

  function ownerListingRow(d) {
    return (
      '<div class="owner-row"><div class="owner-row-img">' +
      img((d.images || [])[0], name(d.name), "") +
      '</div><div class="owner-row-main"><strong>' +
      esc(name(d.name)) +
      '</strong><span>' +
      esc(IUN.pages.expose.regionOf(d)) +
      " · " +
      esc(S.money(d.price)) +
      "</span></div>" +
      statusBadge(d.status) +
      '<div class="owner-row-actions">' +
      link("#/dacha/" + d.id, icon("eye", 16), "icon-btn") +
      '<button class="icon-btn" data-action="edit-listing" data-id="' +
      d.id +
      '">' +
      icon("edit", 16) +
      "</button>" +
      '<button class="icon-btn danger" data-action="delete-listing" data-id="' +
      d.id +
      '">' +
      icon("trash", 16) +
      "</button></div></div>"
    );
  }

  function ownerCalendar(listings, bookings) {
    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth();
    const days = new Date(y, m + 1, 0).getDate();
    const start = (new Date(y, m, 1).getDay() + 6) % 7;
    const bookedDates = new Set();
    bookings.forEach((b) => {
      if (b.status === "cancelled") return;
      let cur = b.checkIn;
      let guard = 0;
      while (cur && cur <= b.checkOut && guard++ < 40) {
        bookedDates.add(cur);
        cur = S.addDays(cur, 1);
      }
    });
    let cells = "";
    for (let i = 0; i < start; i++) cells += '<span class="cal-cell empty"></span>';
    for (let day = 1; day <= days; day++) {
      const iso = S.isoDate(new Date(y, m, day));
      cells += '<span class="cal-cell ' + (bookedDates.has(iso) ? "booked" : "") + '">' + day + "</span>";
    }
    return (
      '<div class="owner-cal"><div class="cal-week">' +
      ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((x) => "<span>" + x + "</span>").join("") +
      '</div><div class="cal-grid">' +
      cells +
      '</div><div class="cal-legend"><span><i class="legend-booked"></i>' +
      esc(t("ownBookings")) +
      "</span></div></div>"
    );
  }

  P.listingModal = function (id) {
    if (!requireAuth()) return;
    const d = id ? S.listingById(id) : null;
    const regions = IUN.data.REGIONS.map((r) => '<option value="' + r.id + '"' + (d && d.region === r.id ? " selected" : "") + ">" + esc(name(r.name)) + "</option>").join("");
    const amenities = S.state.amenities.map(
      (a) =>
        '<label class="check-row"><input type="checkbox" name="amenities" value="' +
        a.id +
        '"' +
        (d && d.amenities.includes(a.id) ? " checked" : "") +
        '><span class="check-box">' +
        icon("check", 12) +
        "</span>" +
        amenityIcon(a, 15) +
        "<span>" +
        esc(name(a.name)) +
        "</span></label>"
    ).join("");
    openModal(
      '<div class="modal-head"><h3>' +
      esc(d ? t("ownFormEditTitle") : t("ownFormTitle")) +
      "</h3></div>" +
      '<div class="modal-body"><form id="listingForm"><div class="form-grid">' +
      '<label class="field field-full">' +
      esc(t("ownFieldName")) +
      '<input class="input" name="title" required value="' +
      esc(d ? name(d.name) : "") +
      '"></label>' +
      '<label class="field">' +
      esc(t("ownFieldRegion")) +
      '<select class="input" name="region">' +
      regions +
      "</select></label>" +
      '<label class="field">' +
      esc(t("ownFieldType")) +
      '<select class="input" name="type">' +
      ["villa", "cottage", "house"].map((v) => '<option value="' + v + '"' + (d && d.type === v ? " selected" : "") + ">" + esc(t("catType" + v.charAt(0).toUpperCase() + v.slice(1))) + "</option>").join("") +
      "</select></label>" +
      '<label class="field">' +
      esc(t("ownFieldPrice")) +
      '<input class="input" name="price" type="number" min="100000" step="50000" required value="' +
      (d ? d.price : 800000) +
      '"></label>' +
      '<label class="field">' +
      esc(t("ownFieldGuests")) +
      '<input class="input" name="guests" type="number" min="1" max="30" required value="' +
      (d ? d.guests : 6) +
      '"></label>' +
      '<label class="field field-full">' +
      esc(t("ownFieldImages")) +
      '<textarea class="input" name="images" rows="2" placeholder="' +
      esc(t("ownFieldImagesHint")) +
      '">' +
      esc(d ? (d.images || []).join("\n") : "") +
      "</textarea></label>" +
      '<label class="field field-full">' +
      esc(t("ownFieldDesc")) +
      '<textarea class="input" name="description" rows="3" required>' +
      esc(d ? name(d.description) : "") +
      "</textarea></label>" +
      '<label class="field field-full">' +
      esc(t("ownFieldContacts")) +
      '<input class="input" name="contacts" value="' +
      esc(d ? d.host.telegram + " / " + d.host.whatsapp : "https://t.me/iun_support") +
      '"></label>' +
      '<div class="field field-full"><label class="filter-label">' +
      esc(t("ownFieldAmenities")) +
      '</label><div class="check-list form-amenities">' +
      amenities +
      "</div></div></div>" +
      '<button class="btn btn-burgundy btn-block" type="submit">' +
      esc(t("ownPublish")) +
      "</button></form></div>",
      { wide: true }
    );
    document.getElementById("listingForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const f = new FormData(e.target);
      const images = (f.get("images") || "")
        .split("\n")
        .map((x) => x.trim())
        .filter(Boolean);
      const title = f.get("title").trim();
      const desc = f.get("description").trim();
      const data = {
        name: L(title, title, title),
        region: f.get("region"),
        type: f.get("type"),
        price: Number(f.get("price")),
        guests: Number(f.get("guests")),
        images: images.length ? images : [IUN.ui.FALLBACK],
        description: L(desc, desc, desc),
        amenities: f.getAll("amenities"),
        host: { name: S.state.currentUser.name, telegram: String(f.get("contacts")).split("/")[0].trim(), whatsapp: String(f.get("contacts")).split("/")[1] ? String(f.get("contacts")).split("/")[1].trim() : "https://wa.me/998901234567", since: new Date().getFullYear() },
        ownerId: S.state.currentUser.id,
        blocked: [],
        rating: 5,
        reviewsCount: 0,
      };
      smsConfirm(() => {
        if (d) {
          S.updateListing(d.id, { ...data, status: "pending" });
        } else {
          S.submitListing(data);
        }
        closeModal();
        toast(t("toastListed"));
        ownerTab = "listings";
        IUN.app.render();
      }, t("authCodeSent", { phone: S.state.currentUser.phone }));
    });
  };

  /* ---------------- admin ---------------- */
  let adminTab = "overview";
  let adminListings = null; // real Supabase rows loaded by admin.html
  function isAdmin() {
    return sessionStorage.getItem(ADMIN_KEY) === "1";
  }

  P.setAdminListings = function (list) {
    adminListings = Array.isArray(list) ? list : null;
  };

  function adminList() {
    return adminListings || S.state.listings;
  }

  P.admin = function () {
    if (!isAdmin()) {
      mount(
        '<section class="container panel-page"><div class="admin-gate">' +
        '<div class="admin-gate-icon">' + icon("shield", 30) + "</div>" +
        '<div class="eyebrow">' + esc(t("adminLoginEyebrow")) + "</div>" +
        "<h1>" + esc(t("adminLoginTitle")) + "</h1>" +
        '<p class="muted">' + esc(t("adminSeparateNote")) + "</p>" +
        '<a class="btn btn-dark" href="admin.html">' + icon("lock", 17) + esc(t("adminPanelLabel")) + "</a>" +
        "</div></section>"
      );
      return;
    }
    const pending = adminList().filter((x) => x.status === "pending").length;
    mount(
      '<section class="container panel-page"><div class="panel-head"><div><div class="eyebrow">' +
      esc(t("navAdmin")) +
      '</div><h1>' +
      esc(t("admTitle")) +
      '</h1><p class="muted">' +
      esc(t("admSubtitle")) +
      "</p></div>" +
      (pending ? '<span class="pending-pill">' + pending + " " + esc(t("admPendingCount")) + "</span>" : "") +
      "</div>" +
      tabs(
        [
          { id: "overview", label: t("admOverview") },
          { id: "listings", label: t("admListings") },
          { id: "users", label: t("admUsers") },
          { id: "payments", label: t("admPayments") },
          { id: "amenities", label: t("admAmenities") },
          { id: "stats", label: t("admStats") },
          { id: "subs", label: t("admSubs") },
        ],
        adminTab,
        "admin-tab"
      ) +
      '<div class="panel-body" id="adminBody"></div></section>'
    );
    P.renderAdmin();
  };

  P.renderAdmin = function () {
    const box = document.getElementById("adminBody");
    if (!box || !isAdmin()) return;
    const st = S.state;
    if (adminTab === "overview") {
      const revenue = st.payments.reduce((s, p) => s + (p.amount || 0), 0);
      box.innerHTML =
        '<div class="kpi-grid">' +
        kpi(st.listings.length, t("admListingsCount"), "home") +
        kpi(st.bookings.length, t("admBookingsCount"), "calendar") +
        kpi(st.users.length, t("admUsersCount"), "users") +
        kpi(S.money(revenue), t("admRevenue"), "wallet", "kpi-burgundy") +
        '</div><div class="panel-card"><h3>' +
        esc(t("admRecent")) +
        '</h3><div class="activity-list">' +
        (st.activity.length
          ? st.activity.slice(0, 10).map(
              (a) =>
                '<div class="activity-row"><span class="activity-dot ' +
                esc(a.type) +
                '"></span><div><strong>' +
                esc(a.label) +
                '</strong><span>' +
                esc(a.user) +
                " · " +
                S.dateShort(a.date) +
                "</span></div>" +
                (a.amount ? "<span>" + esc(S.money(a.amount)) + "</span>" : "") +
                "</div>"
            ).join("")
          : '<p class="muted">—</p>') +
        "</div></div>";
    } else if (adminTab === "listings") {
      const rows = adminList();
      box.innerHTML =
        '<div class="panel-card"><div class="section-head"><h3>' +
        esc(t("admListings")) +
        '</h3><span class="muted">' +
        rows.filter((l) => l.status === "pending").length +
        " " +
        esc(t("admPendingCount")) +
        "</span></div>" +
        (rows.length
          ? '<div class="admin-table">' +
            rows.map(
              (d) =>
                '<div class="admin-row"><div class="admin-row-main">' +
                img((d.images || [])[0], "", "admin-thumb") +
                '<div><strong>' +
                esc(name(d.name)) +
                '</strong><span>' +
                esc(IUN.pages.expose.regionOf(d)) +
                " · " +
                esc(S.money(d.price)) +
                "</span></div></div>" +
                statusBadge(d.status) +
                '<div class="admin-row-actions">' +
                (d.status !== "approved" ? '<button class="btn btn-sm btn-dark" data-action="approve-listing" data-id="' + d.id + '">' + esc(t("admApprove")) + "</button>" : "") +
                (d.status !== "rejected" ? '<button class="btn btn-sm btn-ghost" data-action="reject-listing" data-id="' + d.id + '">' + esc(t("admReject")) + "</button>" : "") +
                link("#/dacha/" + d.id, icon("eye", 16), "icon-btn") +
                "</div></div>"
            ).join("") +
            "</div>"
          : emptyState(t("admNoPending"), "")) +
        "</div>";
    } else if (adminTab === "users") {
      box.innerHTML =
        '<div class="panel-card">' +
        (st.users.length
          ? '<div class="admin-table">' +
            st.users.map(
              (u) =>
                '<div class="admin-row"><div class="admin-row-main"><span class="avatar">' +
                esc(u.name.charAt(0).toUpperCase()) +
                '</span><div><strong>' +
                esc(u.name) +
                "</strong><span>" +
                esc(u.phone) +
                "</span></div></div>" +
                '<select class="input input-sm" data-user-role="' +
                u.id +
                '">' +
                ["client", "owner", "admin"].map((r) => '<option value="' + r + '"' + (u.role === r ? " selected" : "") + ">" + esc(t("adm" + r.charAt(0).toUpperCase() + r.slice(1))) + "</option>").join("") +
                '</select><span class="status-badge ' +
                (u.status === "blocked" ? "bad" : "ok") +
                '">' +
                esc(u.status === "blocked" ? t("admBlock") : t("ownStatusApproved")) +
                '</span><button class="btn btn-sm btn-ghost" data-action="block-user" data-id="' +
                u.id +
                '">' +
                esc(u.status === "blocked" ? t("admUnblock") : t("admBlock")) +
                "</button></div>"
            ).join("") +
            "</div>"
          : emptyState(t("admNoUsers"), "")) +
        "</div>";
    } else if (adminTab === "payments") {
      box.innerHTML =
        '<div class="panel-card">' +
        (st.payments.length
          ? '<div class="admin-table">' +
            st.payments.map(
              (p) =>
                '<div class="admin-row"><div class="admin-row-main"><span class="pay-logo pay-' +
                p.method.toLowerCase() +
                '">' +
                esc(p.method) +
                '</span><div><strong>' +
                esc(S.money(p.amount)) +
                "</strong><span>" +
                S.date(p.date) +
                " · " +
                esc(p.kind) +
                "</span></div></div>" +
                '<span class="status-badge ok">' +
                esc(t("admSuccess")) +
                "</span></div>"
            ).join("") +
            "</div>"
          : emptyState(t("admNoPayments"), "")) +
        "</div>";
    } else if (adminTab === "amenities") {
      box.innerHTML =
        '<div class="panel-card"><div class="section-head"><h3>' +
        esc(t("admAmenities")) +
        '</h3><button class="btn btn-burgundy btn-sm" data-action="amenity-modal">' +
        icon("plus", 15) +
        esc(t("admAddAmenity")) +
        "</button></div>" +
        '<div class="amenity-admin-grid">' +
        st.amenities.map(
          (a) =>
            '<div class="amenity-admin-item">' +
            amenityIcon(a, 19) +
            "<span>" +
            esc(name(a.name)) +
            '</span><button class="icon-btn danger" data-action="delete-amenity" data-id="' +
            esc(a.id) +
            '">' +
            icon("trash", 15) +
            "</button></div>"
        ).join("") +
        "</div></div>";
    } else if (adminTab === "stats") {
      const byRegion = IUN.data.REGIONS.map((r) => ({ label: name(r.name), value: st.listings.filter((l) => l.region === r.id).length })).filter((x) => x.value).sort((a, b) => b.value - a.value);
      const byPlan = IUN.data.PLANS.map((p) => ({ label: name(p.name), value: st.listings.filter((l) => l.plan === p.id).length }));
      const max = Math.max(1, ...byRegion.map((x) => x.value));
      box.innerHTML =
        '<div class="stats-grid"><div class="panel-card"><h3>' +
        esc(t("catRegion")) +
        '</h3><div class="bars">' +
        byRegion.map((x) => '<div class="bar-row"><span>' + esc(x.label) + '</span><div class="bar"><i style="width:' + (x.value / max) * 100 + '%"></i></div><strong>' + x.value + "</strong></div>").join("") +
        '</div></div><div class="panel-card"><h3>' +
        esc(t("ownSubsTitle")) +
        '</h3><div class="bars">' +
        byPlan.map((x) => '<div class="bar-row"><span>' + esc(x.label) + '</span><div class="bar"><i style="width:' + (x.value / Math.max(1, st.listings.length)) * 100 + '%"></i></div><strong>' + x.value + "</strong></div>").join("") +
        '</div></div></div><div class="panel-card"><h3>' +
        esc(t("admConversion")) +
        '</h3><div class="conversion"><strong>' +
        Math.round((st.listings.filter((l) => l.status === "approved").length / Math.max(1, st.listings.length)) * 100) +
        '%</strong><div class="bar big"><i style="width:' +
        Math.round((st.listings.filter((l) => l.status === "approved").length / Math.max(1, st.listings.length)) * 100) +
        '%"></i></div></div></div>';
    } else {
      box.innerHTML =
        '<div class="panel-card">' +
        (st.subscriptions.length
          ? '<div class="admin-table">' +
            st.subscriptions.map(
              (s) => {
                const u = st.users.find((x) => x.id === s.user);
                return (
                  '<div class="admin-row"><div class="admin-row-main"><span class="avatar">' +
                  esc((u && u.name) || "?").charAt(0) +
                  '</span><div><strong>' +
                  esc(name(IUN.data.PLANS.find((p) => p.id === s.plan).name)) +
                  "</strong><span>" +
                  esc((u && u.name) || s.user) +
                  " · " +
                  S.date(s.since) +
                  "</span></div></div><strong>" +
                  esc(S.money(s.amount)) +
                  '</strong><span class="status-badge ok">' +
                  esc(t("ownStatusApproved")) +
                  "</span></div>"
                );
              }
            ).join("") +
            "</div>"
          : emptyState(t("admSubs"), "")) +
        "</div>";
    }
  };

  P.amenityModal = function () {
    openModal(
      '<div class="modal-head"><h3>' +
      esc(t("admAddAmenity")) +
      '</h3></div><div class="modal-body"><form id="amenityForm"><label class="field">' +
      esc(t("admAmenityName")) +
      '<input class="input" name="name" required placeholder="Basseyn | Бассейн | Pool"></label><label class="field">' +
      esc(t("admAmenityIcon")) +
      '<select class="input" name="icon">' +
      Object.keys(IUN.ui.P).map((k) => '<option value="' + k + '">' + k + "</option>").join("") +
      '</select></label><button class="btn btn-burgundy btn-block" type="submit">' +
      esc(t("admAdd")) +
      "</button></form></div>"
    );
    document.getElementById("amenityForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const f = new FormData(e.target);
      const parts = String(f.get("name")).split("|").map((x) => x.trim());
      const id = "am_" + Date.now().toString(36);
      S.addAmenity({ id, name: L(parts[0] || "", parts[1] || parts[0] || "", parts[2] || parts[0] || ""), icon: f.get("icon") || "home", group: "custom" });
      closeModal();
      toast(t("toastAmenity"));
      P.renderAdmin();
    });
  };

  /* ---------------- Abraham AI ---------------- */
  const AI = (IUN.ai = IUN.ai || {});

  const KEYWORDS = [
    ["pool", ["basseyn", "бассейн", "pool", "hovuz"]],
    ["sauna", ["sauna", "hammom", "саун", "бан", "hammam", "bath"]],
    ["billiard", ["billiard", "бильярд", "billiyard"]],
    ["bbq", ["mangal", "мангал", "bbq", "барбекю", "grill"]],
    ["wifi", ["wi-fi", "wifi", "вай-фай"]],
    ["ac", ["konditsioner", "кондиционер", "air condition", "ac"]],
    ["parking", ["avtoturargoh", "парковк", "parking", "mashina"]],
    ["playground", ["bolalar", "детск", "playground", "kid", "bala"]],
    ["river", ["daryo", "ko'l", "kol", "река", "озер", "river", "lake"]],
    ["garden", ["bog'", "бог", "сад", "garden", "terras"]],
    ["gym", ["sport zal", "спортзал", "gym", "fitnes"]],
    ["jacuzzi", ["jakkuzi", "джакузи", "jacuzzi"]],
    ["view", ["tog'", "гор", "mountain", "manzara", "вид"]],
    ["fireplace", ["kamin", "камин", "fireplace"]],
  ];

  function parseMessage(raw) {
    const msg = raw.toLowerCase();
    const f = { amenities: [], region: "", guests: 0, maxPrice: 0, type: "" };
    IUN.data.REGIONS.forEach((r) => {
      r.name.forEach((n) => {
        if (n && msg.includes(n.toLowerCase().replace(/ sh\.| vil\./g, ""))) f.region = r.id;
      });
    });
    if (/toshkent|ташкент|tashkent/.test(msg)) f.region = msg.includes("vil") || msg.includes("област") || msg.includes("region") ? "tashkent_region" : "tashkent_city";
    if (/samarqand|самарканд|samarkand/.test(msg)) f.region = "samarkand";
    if (/buxoro|бухар|bukhara/.test(msg)) f.region = "bukhara";
    if (/surxondaryo|сурхан|surkhan/.test(msg)) f.region = "surkhandarya";
    if (/qoraqalpoq|каракалпак|karakalpak/.test(msg)) f.region = "karakalpakstan";
    if (/farg'|ферган|fergan/.test(msg)) f.region = "fergana";
    if (/namangan|наманган/.test(msg)) f.region = "namangan";
    if (/xorazm|хорезм|khorezm/.test(msg)) f.region = "khorezm";
    if (/jizzax|джизак|jizzakh/.test(msg)) f.region = "jizzakh";
    if (/navoiy|навои|navoi/.test(msg)) f.region = "navoiy";
    KEYWORDS.forEach(([id, words]) => {
      if (words.some((w) => msg.includes(w))) f.amenities.push(id);
    });
    const gm = msg.match(/(\d+)\s*(mehmon|mehmonlar|гост|человек|guest|people|pax)/);
    if (gm) f.guests = Number(gm[1]);
    const bm = msg.match(/(\d+(?:\.\d+)?)\s*(mln|milyon|million|млн|миллион|m)/);
    if (bm) f.maxPrice = Number(bm[1]) * 1000000;
    const rm = msg.match(/(\d{6,})\s*(so'm|сум|sum|uzs)?/);
    if (rm && Number(rm[1]) > 100000) f.maxPrice = Number(rm[1]);
    if (/villa|вилл/.test(msg)) f.type = "villa";
    if (/kottej|коттедж|cottage/.test(msg)) f.type = "cottage";
    return f;
  }

  AI.reply = function (raw) {
    const msg = raw.toLowerCase();
    if (/assalom|salom|привет|здрав|hello|hi|salomu/.test(msg) && msg.length < 30) return { text: t("aiGreetingSub") };
    if (/yordam|помощ|help|nima qil/.test(msg) && !/dacha|дач/.test(msg)) return { text: t("aiFallback") };
    const f = parseMessage(raw);
    if (!f.region && !f.amenities.length && !f.guests && !f.maxPrice && !f.type) {
      return { text: /^[^?]{0,20}\?$/.test(raw.trim()) ? t("aiRegionAsk") : t("aiAskMore") };
    }
    let list = S.state.listings.filter((d) => d.status === "approved" && (d.plan === "standard" || d.plan === "premium"));
    if (f.region) list = list.filter((d) => d.region === f.region);
    if (f.type) list = list.filter((d) => d.type === f.type);
    if (f.guests) list = list.filter((d) => d.guests >= f.guests);
    if (f.maxPrice) list = list.filter((d) => d.price <= f.maxPrice);
    if (f.amenities.length) {
      const scored = list
        .map((d) => ({ d, hits: f.amenities.filter((a) => (d.amenities || []).includes(a)).length }))
        .filter((x) => x.hits > 0)
        .sort((a, b) => b.hits - a.hits || b.d.rating - a.d.rating);
      list = scored.map((x) => x.d);
    } else {
      list.sort((a, b) => b.rating - a.rating);
    }
    if (!list.length) return { text: t("aiNoMatch") };
    return { text: t("aiIntro"), cards: list.slice(0, 3).map((d) => d.id) };
  };

  function messageHtml(m) {
    if (m.role === "user") return '<div class="chat-msg user"><div class="chat-bubble">' + esc(m.text) + "</div></div>";
    let cards = "";
    if (m.cards && m.cards.length) {
      cards =
        '<div class="ai-cards">' +
        m.cards
          .map((id) => {
            const d = S.listingById(id);
            if (!d) return "";
            return (
              '<button class="ai-card" data-link="#/dacha/' +
              d.id +
              '"><span class="ai-card-img">' +
              img((d.images || [])[0], "", "") +
              '</span><span class="ai-card-body"><strong>' +
              esc(name(d.name)) +
              '</strong><small>' +
              esc(IUN.pages.expose.regionOf(d)) +
              " · " +
              icon("star", 11) +
              " " +
              Number(d.rating).toFixed(1) +
              '</small><b>' +
              esc(S.money(d.price)) +
              '<em>' +
              esc(t("perNight")) +
              "</em></b></span>" +
              icon("arrowRight", 16) +
              "</button>"
            );
          })
          .join("") +
        "</div>";
    }
    return (
      '<div class="chat-msg assistant"><div class="chat-avatar">' +
      icon("bot", 19) +
      '</div><div class="chat-main"><div class="chat-bubble">' +
      esc(m.text) +
      "</div>" +
      cards +
      '<div class="chat-note">' +
      icon("info", 12) +
      esc(t("aiOnlyNote")) +
      "</div></div></div>"
    );
  }

  P.aiPage = function () {
    const suggestions = ["aiSuggest1", "aiSuggest2", "aiSuggest3", "aiSuggest4", "aiSuggest5"];
    mount(
      '<section class="ai-page container"><div class="ai-sidebar"><div class="ai-profile"><div class="ai-avatar">' +
      icon("bot", 34) +
      '</div><h1>' +
      esc(t("aiName")) +
      '</h1><p>' +
      esc(t("aiRole")) +
      '</p><span class="ai-online"><i></i>' +
      esc(t("aiOnline")) +
      "</span></div>" +
      '<div class="ai-note">' +
      icon("sparkles", 18) +
      "<p>" +
      esc(t("aiOnlyNote")) +
      "</p></div>" +
      '<div class="ai-suggest"><h4>' +
      esc(t("aiSuggest1")) +
      '</h4>' +
      suggestions
        .map((s) => '<button data-action="ai-suggest" data-text="' + esc(t(s)) + '">' + icon("arrowRight", 14) + esc(t(s)) + "</button>")
        .join("") +
      "</div>" +
      '<button class="btn btn-ghost btn-sm btn-block" data-action="ai-clear">' +
      icon("refresh", 15) +
      esc(t("aiClear")) +
      "</button></div>" +
      '<div class="ai-chat"><div class="chat-head"><div><strong>' +
      esc(t("aiName")) +
      "</strong><span>" +
      esc(t("aiOnline")) +
      "</span></div>" +
      icon("sparkles", 20) +
      "</div>" +
      '<div class="chat-scroll" id="chatScroll"><div id="chatMessages"></div></div>' +
      '<form class="chat-input" id="chatForm"><input class="input" id="chatInput" placeholder="' +
      esc(t("aiPlaceholder")) +
      '" autocomplete="off"><button class="btn btn-burgundy btn-icon" type="submit">' +
      icon("send", 19) +
      "</button></form>" +
      '<div class="chat-disclaimer">' +
      esc(t("aiDisclaimer")) +
      "</div></div></section>"
    );
    P.renderChat();
    document.getElementById("chatForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const input = document.getElementById("chatInput");
      const text = input.value.trim();
      if (!text) return;
      input.value = "";
      sendAi(text);
    });
  };

  function scrollChat() {
    const el = document.getElementById("chatScroll");
    if (el) el.scrollTop = el.scrollHeight;
  }

  P.renderChat = function () {
    const box = document.getElementById("chatMessages");
    if (!box) return;
    if (!S.state.aiMessages.length) {
      box.innerHTML =
        '<div class="chat-msg assistant"><div class="chat-avatar">' +
        icon("bot", 19) +
        '</div><div class="chat-main"><div class="chat-bubble"><strong>' +
        esc(t("aiGreeting")) +
        '</strong><p>' +
        esc(t("aiGreetingSub")) +
        "</p></div></div></div>";
    } else {
      box.innerHTML = S.state.aiMessages.map(messageHtml).join("");
    }
    scrollChat();
  };

  function sendAi(text, fromSuggestion) {
    S.state.aiMessages.push({ role: "user", text, time: Date.now() });
    S.save();
    P.renderChat();
    const box = document.getElementById("chatMessages");
    const typing = document.createElement("div");
    typing.className = "chat-msg assistant";
    typing.id = "aiTyping";
    typing.innerHTML = '<div class="chat-avatar">' + icon("bot", 19) + '</div><div class="chat-main"><div class="chat-bubble typing"><i></i><i></i><i></i></div></div>';
    box.appendChild(typing);
    scrollChat();
    setTimeout(() => {
      const el = document.getElementById("aiTyping");
      if (el) el.remove();
      const reply = AI.reply(text);
      S.state.aiMessages.push({ role: "assistant", text: reply.text, cards: reply.cards || [], time: Date.now() });
      S.save();
      P.renderChat();
    }, 650);
  }

  P.sendAi = sendAi;

  P.setProfileTab = (tab) => { profileTab = tab; syncTabs("profile-tab", tab); P.renderProfile(); };
  P.setOwnerTab = (tab) => { ownerTab = tab; syncTabs("owner-tab", tab); P.renderOwner(); };
  P.setAdminTab = (tab) => { adminTab = tab; syncTabs("admin-tab", tab); P.renderAdmin(); };

  IUN.panels = { smsConfirm, myListings, isAdmin };
})();
