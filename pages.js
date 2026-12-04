/* IUN Rent-Holiday — public pages: home, catalog, detail, map, favorites, bookings */
(function () {
  const IUN = (window.IUN = window.IUN || {});
  const { t, getLang } = IUN.i18n;
  const { icon, esc, img, stars, toast, openModal, closeModal, confirmModal, amenityIcon, emptyState } = IUN.ui;
  const S = IUN.store;

  const P = (IUN.pages = IUN.pages || {});
  let catalogView = "list";
  let catalogPopup = null;
  let bookingCal = { checkIn: "", checkOut: "", month: new Date() };

  const link = (href, label, cls) => '<a class="' + (cls || "") + '" data-link="' + href + '" href="' + href + '">' + label + "</a>";

  function name(entry) {
    return S.localName(entry);
  }

  function regionOf(d) {
    const r = IUN.data.REGIONS.find((x) => x.id === d.region);
    return r ? name(r.name) : d.region;
  }

  function amenityById(id) {
    return S.state.amenities.find((a) => a.id === id);
  }

  function mount(html) {
    const main = document.getElementById("main");
    main.innerHTML = html;
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  /* ---------------- header & footer ---------------- */
  P.header = function () {
    const u = S.state.currentUser;
    const roleLinks = u && u.role === "owner" ? link("#/owner", t("navOwner"), "nav-link") : "";
    const langs = IUN.i18n.ORDER.map(
      (l) => '<option value="' + l + '"' + (l === getLang() ? " selected" : "") + ">" + IUN.i18n.LANG_NAMES[l] + "</option>"
    ).join("");

    return (
      '<header class="site-header" id="siteHeader"><div class="container header-inner">' +
      '<a class="brand" data-link="#/" href="#/"><img class="brand-icon" src="logo-mark.svg" alt="" width="38" height="38"><span class="brand-mark">IUN</span><span class="brand-sub">RENT · HOLIDAY</span></a>' +
      '<nav class="nav-desktop">' +
      link("#/catalog", t("navDachas"), "nav-link") +
      link("#/map", t("navMap"), "nav-link") +
      link("#/ai", t("navAI"), "nav-link") +
      link("#/about", t("navAbout"), "nav-link") +
      roleLinks +
      "</nav>" +
      '<div class="header-actions">' +
      '<label class="lang-wrap" title="' + esc(t("navMenu")) + '">' +
      icon("globe", 17) +
      '<select id="langSelect" class="lang-select" aria-label="Language">' +
      langs +
      "</select>" +
      icon("down", 13) +
      "</label>" +
      (u
        ? '<div class="profile-wrap"><button class="profile-btn" data-action="toggle-profile"><span class="avatar">' +
          esc(u.name.charAt(0).toUpperCase()) +
          "</span><span>" +
          esc(u.name.split(" ")[0]) +
          "</span>" +
          icon("down", 14) +
          '</button><div class="profile-menu" id="profileMenu">' +
          '<div class="profile-menu-head"><strong>' +
          esc(u.name) +
          "</strong><small>" +
          esc(u.phone) +
          "</small></div>" +
          link("#/profile", t("navProfile"), "pm-item") +
          link("#/bookings", t("navBookings"), "pm-item") +
          link("#/favorites", t("navFavorites"), "pm-item") +
          (u.role === "owner" ? link("#/owner", t("navOwner"), "pm-item") : "") +
          (u.role === "admin"
            ? '<a class="pm-item" href="admin.html">' + icon("shield", 16) + esc(t("adminPanelLabel")) + "</a>"
            : "") +
          '<div class="pm-divider"></div><div class="pm-label">' +
          esc(t("demoMode")) +
          "</div>" +
          '<div class="role-switch">' +
          ["client", "owner"].map(
            (r) =>
              '<button data-action="preview-role" data-role="' +
              r +
              '" class="' +
              (u.role === r ? "active" : "") +
              '">' +
              esc(t("adm" + r.charAt(0).toUpperCase() + r.slice(1))) +
              "</button>"
          ).join("") +
          "</div>" +
          '<button class="pm-item pm-logout" data-action="logout">' +
          icon("logout", 16) +
          esc(t("navLogout")) +
          "</button>" +
          "</div></div>"
        : '<button class="btn btn-dark btn-sm" data-action="auth-open">' +
          esc(t("navLogin")) +
          "</button>") +
      '<button class="burger" data-action="toggle-menu" aria-label="' + esc(t("navMenu")) + '">' +
      icon("menu", 23) +
      "</button>" +
      "</div></div>" +
      '<nav class="mobile-nav" id="mobileNav">' +
      link("#/catalog", t("navDachas"), "nav-link") +
      link("#/map", t("navMap"), "nav-link") +
      link("#/ai", t("navAI"), "nav-link") +
      link("#/favorites", t("navFavorites"), "nav-link") +
      link("#/bookings", t("navBookings"), "nav-link") +
      (u ? link("#/profile", t("navProfile"), "nav-link") : "") +
      (u && u.role === "owner" ? link("#/owner", t("navOwner"), "nav-link") : "") +
      link("#/about", t("navAbout"), "nav-link") +
      "</nav></header>"
    );
  };

  P.footer = function () {
    return (
      '<footer class="site-footer"><div class="container footer-grid">' +
      '<div class="footer-brand"><a class="brand brand-light" data-link="#/" href="#/"><img class="brand-icon" src="logo-mark.svg" alt="" width="38" height="38"><span class="brand-mark">IUN</span><span class="brand-sub">RENT · HOLIDAY</span></a>' +
      "<p>" +
      esc(t("footerTagline")) +
      '</p><div class="footer-social">' +
      '<a href="https://t.me/iun_support" target="_blank" rel="noopener" aria-label="Telegram">' +
      icon("telegram", 18) +
      "</a>" +
      '<a href="https://wa.me/998901234567" target="_blank" rel="noopener" aria-label="WhatsApp">' +
      icon("whatsapp", 18) +
      "</a></div></div>" +
      '<div><h3>' +
      esc(t("footerExplore")) +
      "</h3>" +
      link("#/catalog", t("navDachas"), "footer-link") +
      link("#/map", t("navMap"), "footer-link") +
      link("#/ai", t("navAI"), "footer-link") +
      link("#/owner", t("navHost"), "footer-link") +
      "</div>" +
      '<div><h3>' +
      esc(t("footerHelp")) +
      "</h3>" +
      link("#/bookings", t("navBookings"), "footer-link") +
      link("#/favorites", t("navFavorites"), "footer-link") +
      link("#/about", t("footerSupport"), "footer-link") +
      '<a class="footer-link footer-admin" href="admin.html">' + esc(t("adminPanelLabel")) + "</a>" +
      "</div>" +
      '<div><h3>' +
      esc(t("footerContacts")) +
      "</h3>" +
      '<a class="footer-link" href="tel:+998901234567">+998 90 123 45 67</a>' +
      '<a class="footer-link" href="mailto:hello@iun.uz">hello@iun.uz</a>' +
      '<span class="footer-link">' +
      esc(t("footerLegal")) +
      ": " +
      esc(t("footerPrivacy")) +
      "</span></div>" +
      "</div><div class=\"container footer-bottom\"><span>© 2026 IUN Rent-Holiday. " +
      esc(t("footerRights")) +
      '</span><span>' +
      esc(t("demoMode")) +
      " · " +
      esc(t("brandTagline")) +
      "</span></div></footer>"
    );
  };

  /* ---------------- shared cards ---------------- */
  P.dachaCard = function (d, compact) {
    const fav = S.isFavorite(d.id);
    const aiPlan = d.plan === "standard" || d.plan === "premium";
    const region = regionOf(d);
    const reviewCount = d.reviewsCount || S.reviewsFor(d.id).length;
    return (
      '<article class="dacha-card" data-link="#/dacha/' +
      d.id +
      '">' +
      '<div class="card-media"><div class="card-media-track">' +
      (d.images || []).slice(0, 3).map((src, i) => img(src, name(d.name), "card-img", i === 0)).join("") +
      '</div><button class="card-fav ' +
      (fav ? "active" : "") +
      '" data-fav="' +
      d.id +
      '" aria-label="Favorite">' +
      icon("heart", 19) +
      "</button>" +
      '<div class="card-badges">' +
      (d.plan === "premium" ? '<span class="badge badge-dark">' + esc(t("premium")) + "</span>" : "") +
      (aiPlan ? '<span class="badge badge-burgundy">' + icon("sparkles", 13) + esc(t("aiPick")) + "</span>" : "") +
      "</div>" +
      '<button class="card-arrow card-prev" data-scroll="-1" aria-label="prev">' +
      icon("left", 17) +
      "</button>" +
      '<button class="card-arrow card-next" data-scroll="1" aria-label="next">' +
      icon("right", 17) +
      "</button>" +
      "</div>" +
      '<div class="card-body"><div class="card-top"><span class="card-region">' +
      esc(region) +
      "</span><span class=\"card-rating\">" +
      icon("star", 14) +
      " " +
      Number(d.rating).toFixed(1) +
      ' <small>(' +
      reviewCount +
      ")</small></span></div>" +
      '<h3 class="card-title">' +
      esc(name(d.name)) +
      "</h3>" +
      '<div class="card-amenities">' +
      (d.amenities || []).slice(0, compact ? 3 : 4).map((a) => {
        const am = amenityById(a);
        return am ? '<span title="' + esc(name(am.name)) + '">' + amenityIcon(am, 15) + "</span>" : "";
      }).join("") +
      '<span class="card-capacity">' +
      icon("users", 14) +
      d.guests +
      "</span></div>" +
      '<div class="card-bottom"><span class="card-price"><strong>' +
      esc(S.money(d.price)) +
      '</strong><small>' +
      esc(t("perNight")) +
      "</small></span>" +
      '<span class="card-cta">' +
      icon("arrowRight", 18) +
      "</span></div></div></article>"
    );
  };

  function searchBar(hero) {
    const regions = IUN.data.REGIONS.map((r) => '<option value="' + r.id + '">' + esc(name(r.name)) + "</option>").join("");
    const today = S.isoDate(new Date());
    return (
      '<form class="search-bar ' +
      (hero ? "search-hero" : "") +
      '" id="heroSearchForm"><div class="search-field">' +
      icon("pin", 19) +
      '<label>' +
      esc(t("heroLocation")) +
      '<select name="region"><option value="">' +
      esc(t("catAllRegions")) +
      "</option>" +
      regions +
      "</select></label></div>" +
      '<div class="search-field">' +
      icon("calendar", 19) +
      '<label>' +
      esc(t("heroCheckin")) +
      '<input type="date" name="checkin" min="' +
      today +
      '" value="' +
      (bookingCal.checkIn || "") +
      '"></label></div>' +
      '<div class="search-field">' +
      icon("calendar", 19) +
      '<label>' +
      esc(t("heroCheckout")) +
      '<input type="date" name="checkout" min="' +
      today +
      '" value="' +
      (bookingCal.checkOut || "") +
      '"></label></div>' +
      '<div class="search-field">' +
      icon("users", 19) +
      '<label>' +
      esc(t("heroGuests")) +
      '<select name="guests">' +
      [1, 2, 3, 4, 5, 6, 8, 10, 12].map((n) => '<option value="' + n + '"' + (n === 2 ? " selected" : "") + ">" + n + "</option>").join("") +
      "</select></label></div>" +
      '<button class="btn btn-burgundy search-submit" type="submit">' +
      icon("search", 18) +
      esc(t("heroSearch")) +
      "</button></form>"
    );
  }

  /* ---------------- home ---------------- */
  P.home = function () {
    const featured = S.state.listings.filter((d) => d.status === "approved" && d.featured).slice(0, 4);
    const quickAmenities = ["pool", "sauna", "billiard", "bbq", "river", "playground"].map((id) => amenityById(id)).filter(Boolean);
    mount(
      '<section class="hero"><div class="hero-bg">' +
      img("https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=2000&q=85", "", "hero-img", true) +
      '</div><div class="hero-overlay"></div><div class="container hero-content">' +
      '<div class="eyebrow eyebrow-light">' +
      icon("sparkles", 15) +
      esc(t("heroEyebrow")) +
      "</div>" +
      "<h1>" +
      esc(t("heroTitleA")) +
      '<br><em>' +
      esc(t("heroTitleB")) +
      "</em></h1>" +
      '<p class="hero-sub">' +
      esc(t("heroSubtitle")) +
      "</p>" +
      searchBar(true) +
      '<div class="hero-stats">' +
      [
        [S.approvedListings().length, "statDachas"],
        [IUN.data.REGIONS.length, "statRegions"],
        ["2 400+", "statGuests"],
        ["24/7", "statSupport"],
      ].map((x) => '<div><strong>' + x[0] + "</strong><span>" + esc(t(x[1])) + "</span></div>").join("") +
      "</div></div></section>" +
      '<section class="section"><div class="container">' +
      '<div class="section-head"><div><div class="eyebrow">' +
      esc(t("featuredEyebrow")) +
      "</div><h2>" +
      esc(t("featuredTitle")) +
      '</h2><p class="muted">' +
      esc(t("featuredSubtitle")) +
      "</p></div>" +
      link("#/catalog", esc(t("viewAll")) + " " + icon("arrowRight", 16), "text-link") +
      '</div><div class="cards-grid">' +
      featured.map((d) => P.dachaCard(d)).join("") +
      "</div></div></section>" +
      '<section class="section section-soft"><div class="container">' +
      '<div class="section-head center"><div><div class="eyebrow">' +
      esc(t("amenEyebrow")) +
      "</div><h2>" +
      esc(t("amenTitle")) +
      '</h2><p class="muted">' +
      esc(t("amenSubtitle")) +
      "</p></div></div>" +
      '<div class="amenity-quick">' +
      quickAmenities.map(
        (a) =>
          '<button class="amenity-chip" data-action="amenity-search" data-id="' +
          a.id +
          '">' +
          amenityIcon(a, 22) +
          "<span>" +
          esc(name(a.name)) +
          "</span></button>"
      ).join("") +
      "</div></div></section>" +
      '<section class="section"><div class="container why-grid">' +
      '<div class="why-intro"><div class="eyebrow">' +
      esc(t("whyEyebrow")) +
      '</div><h2>' +
      esc(t("whyTitle")) +
      '</h2><p class="muted">' +
      esc(t("whySubtitle")) +
      "</p></div>" +
      '<div class="why-items">' +
      [1, 2, 3, 4].map(
        (i) =>
          '<div class="why-item"><span class="why-num">0' +
          i +
          "</span><div><h3>" +
          esc(t("why" + i + "Title")) +
          "</h3><p>" +
          esc(t("why" + i + "Text")) +
          "</p></div></div>"
      ).join("") +
      "</div></div></section>" +
      '<section class="section ai-banner-section"><div class="container"><div class="ai-banner">' +
      '<div class="ai-banner-art">' +
      '<div class="orb orb1"></div><div class="orb orb2"></div><div class="ai-mark">' +
      icon("bot", 54) +
      "</div></div>" +
      '<div class="ai-banner-body"><div class="eyebrow">' +
      esc(t("aiEyebrow")) +
      '</div><h2>' +
      esc(t("aiBannerTitle")) +
      '</h2><p>' +
      esc(t("aiBannerText")) +
      '</p><button class="btn btn-burgundy" data-link="#/ai">' +
      esc(t("aiBannerBtn")) +
      " " +
      icon("arrowRight", 17) +
      "</button></div></div></div></section>" +
      '<section class="section"><div class="container host-banner"><div>' +
      '<div class="eyebrow">' +
      esc(t("hostEyebrow")) +
      '</div><h2>' +
      esc(t("hostTitle")) +
      '</h2><p class="muted">' +
      esc(t("hostText")) +
      '</p><div class="host-trust">' +
      icon("shield", 17) +
      esc(t("hostTrusted")) +
      "</div></div>" +
      '<button class="btn btn-light" data-action="listing-open">' +
      esc(t("hostBtn")) +
      " " +
      icon("arrowRight", 17) +
      "</button></div></section>"
    );
    const form = document.getElementById("heroSearchForm");
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const f = new FormData(form);
      S.state.filters.region = f.get("region") || "";
      S.state.filters.guests = Number(f.get("guests")) || 1;
      S.state.filters.checkin = f.get("checkin") || "";
      S.state.filters.checkout = f.get("checkout") || "";
      S.save();
      location.hash = "#/catalog";
    });
  };

  /* ---------------- catalog ---------------- */
  P.catalog = function (view, popupId) {
    if (view) catalogView = view;
    catalogPopup = popupId || null;
    const f = S.state.filters;
    const today = S.isoDate(new Date());
    const regions = IUN.data.REGIONS.map(
      (r) => '<option value="' + r.id + '"' + (f.region === r.id ? " selected" : "") + ">" + esc(name(r.name)) + "</option>"
    ).join("");
    const amenities = S.state.amenities.map(
      (a) =>
        '<label class="check-row"><input type="checkbox" data-amenity="' +
        a.id +
        '"' +
        (f.amenities.includes(a.id) ? " checked" : "") +
        '><span class="check-box">' +
        icon("check", 12) +
        "</span>" +
        amenityIcon(a, 16) +
        "<span>" +
        esc(name(a.name)) +
        "</span></label>"
    ).join("");

    mount(
      '<section class="page-head container"><div class="eyebrow">' +
      esc(t("catEyebrow")) +
      '</div><h1>' +
      esc(t("catTitle")) +
      '</h1><p class="muted">' +
      esc(t("catSubtitle")) +
      "</p></section>" +
      '<section class="catalog-page container"><button class="mobile-filter-btn btn btn-outline" data-action="toggle-filters">' +
      icon("filter", 17) +
      esc(t("catMobileFilters")) +
      "</button>" +
      '<aside class="filters" id="filtersPanel"><div class="filters-head"><h3>' +
      icon("sliders", 18) +
      esc(t("catFilters")) +
      '</h3><button class="link-btn" data-action="clear-filters">' +
      esc(t("catClear")) +
      "</button></div>" +
      '<div class="filter-group"><label class="filter-label">' +
      esc(t("catRegion")) +
      '</label><select id="fRegion" class="input"><option value="">' +
      esc(t("catAllRegions")) +
      "</option>" +
      regions +
      "</select></div>" +
      '<div class="filter-group"><label class="filter-label">' +
      esc(t("detailSelectDates")) +
      '</label><div class="date-range-row"><input id="fCheckin" class="input" type="date" min="' +
      today +
      '" value="' +
      esc(f.checkin || "") +
      '"><input id="fCheckout" class="input" type="date" min="' +
      today +
      '" value="' +
      esc(f.checkout || "") +
      '"></div></div>' +
      '<div class="filter-group"><label class="filter-label">' +
      esc(t("catPrice")) +
      '</label><div class="range-row"><input id="fMin" class="input" type="number" min="0" step="50000" value="' +
      (f.minPrice || 0) +
      '" placeholder="' +
      esc(t("catFrom")) +
      '"><input id="fMax" class="input" type="number" min="0" step="50000" value="' +
      (f.maxPrice || 100000000) +
      '" placeholder="' +
      esc(t("catTo")) +
      '"></div></div>' +
      '<div class="filter-group"><label class="filter-label">' +
      esc(t("catGuests")) +
      '</label><div class="counter"><button data-action="guest-minus">−</button><strong id="guestCount">' +
      f.guests +
      '</strong><button data-action="guest-plus">+</button></div></div>' +
      '<div class="filter-group"><label class="filter-label">' +
      esc(t("catType")) +
      '</label><select id="fType" class="input">' +
      ["", "villa", "cottage", "house"].map(
        (v) =>
          '<option value="' +
          v +
          '"' +
          (f.type === v ? " selected" : "") +
          ">" +
          esc(t(v ? "catType" + v.charAt(0).toUpperCase() + v.slice(1) : "catTypeAll")) +
          "</option>"
      ).join("") +
      "</select></div>" +
      '<div class="filter-group"><label class="filter-label">' +
      esc(t("catRating")) +
      '</label><select id="fRating" class="input">' +
      [0, 4, 4.5, 4.8].map(
        (v) =>
          '<option value="' +
          v +
          '"' +
          (Number(f.rating) === v ? " selected" : "") +
          ">" +
          (v === 0 ? esc(t("catAnyRating")) : v + "+ " + esc(t("catPlus"))) +
          "</option>"
      ).join("") +
      "</select></div>" +
      '<div class="filter-group"><label class="filter-label">' +
      esc(t("catAmenities")) +
      '</label><div class="check-list">' +
      amenities +
      "</div></div>" +
      '<button class="btn btn-dark btn-block mobile-apply" data-action="close-filters">' +
      esc(t("catShowResults")) +
      "</button></aside>" +
      '<div class="catalog-results"><div class="results-bar">' +
      '<div class="results-count" id="resultsCount"></div>' +
      '<div class="results-tools"><input id="fQuery" class="input search-input" placeholder="' +
      esc(t("search")) +
      '" value="' +
      esc(f.query || "") +
      '"><select id="fSort" class="input sort-select">' +
      ["recommended", "priceAsc", "priceDesc", "rating", "new"].map(
        (v) => '<option value="' + v + '"' + (f.sort === v ? " selected" : "") + ">" + esc(t("catSort" + v.charAt(0).toUpperCase() + v.slice(1))) + "</option>"
      ).join("") +
      '</select><div class="view-toggle"><button class="' +
      (catalogView === "list" ? "active" : "") +
      '" data-action="catalog-view" data-view="list" title="' +
      esc(t("catList")) +
      '">' +
      icon("grid", 17) +
      '</button><button class="' +
      (catalogView === "map" ? "active" : "") +
      '" data-action="catalog-view" data-view="map" title="' +
      esc(t("catMap")) +
      '">' +
      icon("pin", 17) +
      "</button></div></div></div>" +
      '<div id="catalogContent"></div></div></section>'
    );
    P.renderCatalogResults();
  };

  function filteredDachas() {
    const f = S.state.filters;
    let list = S.state.listings.filter((d) => d.status === "approved");
    if (f.region) list = list.filter((d) => d.region === f.region);
    if (f.minPrice) list = list.filter((d) => d.price >= Number(f.minPrice));
    if (f.maxPrice) list = list.filter((d) => d.price <= Number(f.maxPrice));
    if (f.guests) list = list.filter((d) => d.guests >= Number(f.guests));
    if (f.type) list = list.filter((d) => d.type === f.type);
    if (Number(f.rating)) list = list.filter((d) => Number(d.rating) >= Number(f.rating));
    if (f.amenities && f.amenities.length) list = list.filter((d) => f.amenities.every((a) => (d.amenities || []).includes(a)));
    if (f.checkin && f.checkout) list = list.filter((d) => S.isRangeFree(d.id, f.checkin, f.checkout));
    if (f.query) {
      const q = f.query.toLowerCase().trim();
      list = list.filter(
        (d) =>
          name(d.name).toLowerCase().includes(q) ||
          regionOf(d).toLowerCase().includes(q) ||
          (d.description || []).join(" ").toLowerCase().includes(q)
      );
    }
    const by = {
      recommended: (a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || b.rating - a.rating,
      priceAsc: (a, b) => a.price - b.price,
      priceDesc: (a, b) => b.price - a.price,
      rating: (a, b) => b.rating - a.rating,
      new: (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
    };
    return list.sort(by[f.sort] || by.recommended);
  }

  P.mapHtml = function (list, popupId) {
    const pins = list
      .map((d) => {
        const r = IUN.data.REGIONS.find((x) => x.id === d.region);
        const x = r ? r.x : 50;
        const y = r ? r.y : 50;
        return (
          '<button class="map-pin ' +
          (d.plan === "premium" ? "pin-premium" : "") +
          '" style="left:' +
          x +
          "%;top:" +
          y +
          '%" data-action="map-pin" data-id="' +
          d.id +
          '"><span>' +
          (d.price / 1000000).toFixed(1) +
          "m</span></button>"
        );
      })
      .join("");
    const popupD = popupId ? list.find((d) => d.id === popupId) : null;
    return (
      '<div class="map-canvas"><svg class="map-shape" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' +
      '<path d="M4 30 L12 24 L18 12 L30 8 L42 14 L52 10 L62 16 L72 20 L84 22 L94 34 L90 46 L96 54 L88 66 L80 70 L74 84 L62 94 L50 88 L40 92 L30 84 L22 74 L14 70 L8 58 L10 46 Z"/>' +
      "</svg>" +
      '<span class="map-label">' +
      esc(t("mapLabel")) +
      "</span>" +
      pins +
      (popupD
        ? '<div class="map-popup"><button class="map-popup-close" data-action="map-popup-close">' +
          icon("x", 15) +
          "</button>" +
          img((popupD.images || [])[0], "", "map-popup-img") +
          '<div class="map-popup-body"><strong>' +
          esc(name(popupD.name)) +
          "</strong><span>" +
          esc(regionOf(popupD)) +
          " · " +
          esc(S.money(popupD.price)) +
          '</span><button class="btn btn-burgundy btn-xs" data-link="#/dacha/' +
          popupD.id +
          '">' +
          esc(t("aiOpenDacha")) +
          "</button></div></div>"
        : "") +
      "</div>"
    );
  };

  P.renderCatalogResults = function () {
    const box = document.getElementById("catalogContent");
    if (!box) return;
    const list = filteredDachas();
    const count = document.getElementById("resultsCount");
    if (count) count.innerHTML = esc(t("catFound", { n: list.length })).replace(String(list.length), "<strong>" + list.length + "</strong>");
    if (!list.length) {
      box.innerHTML = emptyState(t("catNoResults"), t("catNoResultsText"), '<button class="btn btn-dark" data-action="clear-filters">' + esc(t("catReset")) + "</button>");
      return;
    }
    if (catalogView === "map") {
      box.innerHTML = '<div class="catalog-map-layout">' + P.mapHtml(list, catalogPopup) + '<div class="map-list">' + list.slice(0, 6).map((d) => P.dachaCard(d, true)).join("") + "</div></div>";
    } else {
      box.innerHTML = '<div class="cards-grid catalog-grid">' + list.map((d) => P.dachaCard(d)).join("") + "</div>";
    }
  };

  P.mapPage = function (popupId) {
    const list = S.approvedListings();
    mount(
      '<section class="page-head container"><div class="eyebrow">' +
      esc(t("catMap")) +
      '</div><h1>' +
      esc(t("mapTitle")) +
      '</h1><p class="muted">' +
      esc(t("mapSubtitle")) +
      "</p></section>" +
      '<section class="container map-page">' +
      P.mapHtml(list, popupId) +
      '<div class="map-note">' +
      icon("info", 16) +
      esc(t("catFound", { n: list.length })) +
      "</div></section>"
    );
    const canvas = document.querySelector(".map-page .map-canvas");
    if (canvas) canvas.style.minHeight = "620px";
  };

  /* ---------------- detail ---------------- */
  function listingMedia(d) {
    if (Array.isArray(d.media) && d.media.length) {
      return d.media
        .filter((m) => m && m.url)
        .map((m) => ({
          type: m.type === "video" ? "video" : "image",
          url: m.url,
          poster: m.poster || null,
        }));
    }
    const imgs = (d.images || []).filter(Boolean).map((url) => ({ type: "image", url }));
    const vids = (d.videos || []).filter(Boolean).map((url, i) => ({
      type: "video",
      url,
      poster: (d.videoPosters || [])[i] || null,
    }));
    return imgs.concat(vids);
  }

  function calendarHtml(d) {
    const month = bookingCal.month;
    const y = month.getFullYear();
    const m = month.getMonth();
    const first = new Date(y, m, 1);
    const start = (first.getDay() + 6) % 7;
    const days = new Date(y, m + 1, 0).getDate();
    const today = S.isoDate(new Date());
    const blocked = S.blockedDatesFor(d.id);
    let cells = "";
    for (let i = 0; i < start; i++) cells += '<span class="cal-cell empty"></span>';
    for (let day = 1; day <= days; day++) {
      const iso = S.isoDate(new Date(y, m, day));
      const disabled = iso < today || blocked.has(iso);
      const inRange = bookingCal.checkIn && bookingCal.checkOut && iso >= bookingCal.checkIn && iso <= bookingCal.checkOut;
      const selected = iso === bookingCal.checkIn || iso === bookingCal.checkOut;
      cells +=
        '<button class="cal-cell ' +
        (disabled ? "disabled" : "") +
        (selected ? "selected" : "") +
        (inRange ? " in-range" : "") +
        '"' +
        (disabled ? " disabled" : ' data-day="' + iso + '"') +
        ">" +
        day +
        "</button>";
    }
    const monthName = month.toLocaleDateString(IUN.i18n.getLang() === "ru" ? "ru-RU" : IUN.i18n.getLang() === "en" ? "en-US" : "uz-UZ", { month: "long", year: "numeric" });
    return (
      '<div class="booking-calendar"><div class="cal-head"><button type="button" data-action="cal-prev">' +
      icon("left", 16) +
      '</button><strong>' +
      esc(monthName) +
      '</strong><button type="button" data-action="cal-next">' +
      icon("right", 16) +
      "</button></div>" +
      '<div class="cal-week">' +
      ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((x) => "<span>" + x + "</span>").join("") +
      '</div><div class="cal-grid">' +
      cells +
      "</div></div>"
    );
  }

  function bookingSummary(d) {
    const nights = S.nightsBetween(bookingCal.checkIn, bookingCal.checkOut);
    const price = d.price * nights;
    const fee = Math.round(price * 0.05);
    return {
      nights,
      price,
      fee,
      total: price + fee,
      dueNow: Math.round((price + fee) / 2),
    };
  }

  function updateBookingBox(d) {
    const box = document.getElementById("bookingBox");
    if (!box) return;
    const s = bookingSummary(d);
    const summary = document.getElementById("bookingSummary");
    if (summary) {
      summary.innerHTML =
        '<div><span>' +
        esc(t("detailCheckin")) +
        "</span><strong>" +
        S.dateShort(bookingCal.checkIn) +
        "</strong></div><div><span>" +
        esc(t("detailCheckout")) +
        "</span><strong>" +
        S.dateShort(bookingCal.checkOut) +
        "</strong></div><div><span>" +
        esc(t("nights")) +
        "</span><strong>" +
        s.nights +
        "</strong></div>";
    }
    const calc = document.getElementById("bookingCalc");
    if (calc) {
      calc.innerHTML =
        '<div><span>' +
        esc(t("detailPrice")) +
        ' × ' +
        s.nights +
        '</span><span>' +
        esc(S.money(s.price)) +
        '</span></div><div><span>' +
        esc(t("detailService")) +
        '</span><span>' +
        esc(S.money(s.fee)) +
        '</span></div><div class="calc-total"><span>' +
        esc(t("detailDueNow")) +
        '</span><strong>' +
        esc(S.money(s.dueNow)) +
        '</strong></div><div class="calc-later">' +
        esc(t("detailDueLater")) +
        ": " +
        esc(S.money(s.total - s.dueNow)) +
        "</div>";
    }
    const btn = document.getElementById("reserveBtn");
    if (btn) btn.disabled = !s.nights || !S.isRangeFree(d.id, bookingCal.checkIn, bookingCal.checkOut);
  }

  P.refreshCalendar = function (d) {
    const el = document.getElementById("calendarWrap");
    if (el) el.innerHTML = calendarHtml(d);
    updateBookingBox(d);
  };

  P.detail = function (id) {
    const d = S.listingById(id);
    if (!d) return P.notFound();
    const reviews = d.reviews && d.reviews.length ? d.reviews : S.reviewsFor(id);
    const aiPlan = d.plan === "standard" || d.plan === "premium";
    const imgs = d.images || [];
    const videos = listingMedia(d).filter((m) => m.type === "video");
    const region = IUN.data.REGIONS.find((r) => r.id === d.region);
    const fav = S.isFavorite(d.id);
    const now = new Date();
    const calMonth = now.getDate() > 25 ? new Date(now.getFullYear(), now.getMonth() + 1, 1) : new Date();
    bookingCal = { checkIn: S.state.filters.checkin || "", checkOut: S.state.filters.checkout || "", month: calMonth };

    mount(
      '<section class="container detail-page"><div class="breadcrumb">' +
      link("#/", t("navHome")) +
      "<span>/</span>" +
      link("#/catalog", t("navDachas")) +
      "<span>/</span><span>" +
      esc(name(d.name)) +
      "</span></div>" +
      '<div class="detail-gallery">' +
      img(imgs[0], name(d.name), "gal-main") +
      '<div class="gal-side">' +
      imgs.slice(1, 5).map((src, i) => '<button data-lightbox="' + i + 1 + '" data-dacha="' + d.id + '">' + img(src, "", "") + "</button>").join("") +
      "</div>" +
      '<button class="gal-all" data-action="gallery-open" data-id="' +
      d.id +
      '">' +
      icon("camera", 17) +
      esc(t("detailMorePhotos")) +
      "</button></div>" +
      (videos.length
        ? '<div class="detail-videos"><div class="detail-videos-head"><span class="eyebrow">' +
          esc(t("detailVideo")) +
          '</span></div><div class="detail-video-grid">' +
          videos
            .map((v) => {
              return (
                '<video class="detail-video" controls preload="metadata" playsinline' +
                (v.poster ? ' poster="' + esc(v.poster) + '"' : "") +
                '><source src="' +
                esc(v.url) +
                '" type="video/mp4">' +
                esc(t("detailVideo")) +
                "</video>"
              );
            })
            .join("") +
          "</div></div>"
        : "") +
      '<div class="detail-grid"><div class="detail-main">' +
      '<div class="detail-title-row"><div><div class="eyebrow">' +
      esc(regionOf(d)) +
      "</div><h1>" +
      esc(name(d.name)) +
      '</h1><div class="detail-meta">' +
      icon("star", 16) +
      "<strong>" +
      Number(d.rating).toFixed(1) +
      "</strong><span>(" +
      (d.reviewsCount || reviews.length) +
      " " +
      esc(t("reviews")) +
      ")</span><span>·</span><span>" +
      icon("users", 15) +
      esc(t("detailCapacity", { n: d.guests })) +
      "</span></div></div>" +
      '<button class="btn btn-outline btn-icon ' +
      (fav ? "is-fav" : "") +
      '" data-fav="' +
      d.id +
      '">' +
      icon("heart", 18) +
      "</button></div>" +
      '<div class="detail-pills">' +
      (aiPlan ? '<span class="pill pill-ai">' + icon("sparkles", 15) + esc(t("aiPick")) + "</span>" : "") +
      (d.plan === "premium" ? '<span class="pill">' + esc(t("premium")) + "</span>" : "") +
      '<span class="pill">' +
      icon("shield", 15) +
      esc(t("verified")) +
      "</span></div>" +
      '<section class="detail-section"><h2>' +
      esc(t("detailAbout")) +
      '</h2><p class="detail-desc">' +
      esc(name(d.description)) +
      "</p></section>" +
      '<section class="detail-section"><h2>' +
      esc(t("detailAmenities")) +
      '</h2><div class="detail-amenities">' +
      (d.amenities || []).map((a) => {
        const am = amenityById(a);
        return am ? '<div class="am-item">' + amenityIcon(am, 20) + "<span>" + esc(name(am.name)) + "</span></div>" : "";
      }).join("") +
      "</div></section>" +
      '<section class="detail-section"><h2>' +
      esc(t("detailLocation")) +
      '</h2><div class="detail-map-wrap">' +
      P.mapHtml([d], d.id) +
      '<div class="detail-location-info"><strong>' +
      esc(regionOf(d)) +
      ", " +
      esc(t("mapLabel")) +
      "</strong><span>" +
      esc(name(d.description).slice(0, 120)) +
      '...</span><a class="text-link" target="_blank" rel="noopener" href="https://www.google.com/maps/search/' +
      encodeURIComponent(regionOf(d) + " Uzbekistan") +
      '">' +
      esc(t("mapOpen")) +
      " " +
      icon("arrowRight", 15) +
      "</a></div></div></section>" +
      '<section class="detail-section"><div class="section-head"><h2>' +
      esc(t("detailReviews")) +
      '</h2><button class="link-btn" data-action="review-open" data-id="' +
      d.id +
      '">' +
      esc(t("detailWriteReview")) +
      "</button></div>" +
      '<div class="reviews-list">' +
      (reviews.length
        ? reviews
            .map(
              (r) =>
                '<div class="review"><div class="review-avatar">' +
                esc((r.author || "Mehmon").charAt(0).toUpperCase()) +
                '</div><div class="review-body"><div class="review-top"><strong>' +
                esc(r.author || "Mehmon") +
                "</strong><span>" +
                S.date(r.date) +
                "</span></div>" +
                stars(r.rating, 13) +
                "<p>" +
                esc(S.localName(r.text)) +
                "</p></div></div>"
            )
            .join("")
        : '<p class="muted">' +
          esc(t("reviewNoReviews")) +
          "</p>") +
      "</div></section>" +
      '<section class="detail-section host-card"><div class="host-avatar">' +
      esc(d.host.name.charAt(0).toUpperCase()) +
      '</div><div><div class="eyebrow">' +
      esc(t("detailHost")) +
      '</div><h3>' +
      esc(d.host.name) +
      '</h3><span class="muted">IUN ' +
      d.host.since +
      '</span></div><div class="host-contacts"><a class="btn btn-outline btn-sm" target="_blank" rel="noopener" href="' +
      esc(d.host.telegram) +
      '">' +
      icon("telegram", 16) +
      esc(t("detailTelegram")) +
      '</a><a class="btn btn-outline btn-sm" target="_blank" rel="noopener" href="' +
      esc(d.host.whatsapp) +
      '">' +
      icon("whatsapp", 16) +
      esc(t("detailWhatsapp")) +
      "</a></div></section>" +
      "</div>" +
      '<aside class="detail-aside"><div class="booking-box" id="bookingBox"><div class="booking-price"><strong>' +
      esc(S.money(d.price)) +
      '</strong><span>' +
      esc(t("perNight")) +
      "</span></div>" +
      '<div class="booking-dates"><label>' +
      esc(t("detailSelectDates")) +
      '</label><div id="calendarWrap">' +
      calendarHtml(d) +
      '</div><div class="booking-summary" id="bookingSummary"></div></div>' +
      '<div class="booking-calc" id="bookingCalc"></div>' +
      '<div class="booking-method"><label>' +
      esc(t("detailPayWith")) +
      '</label><div class="pay-methods">' +
      ["Payme", "Click", "Uzum"].map(
        (p, i) =>
          '<label class="pay-method"><input type="radio" name="payMethod" value="' +
          p +
          '"' +
          (i === 0 ? " checked" : "") +
          '><span class="pay-logo pay-' +
          p.toLowerCase() +
          '">' +
          p +
          "</span></label>"
      ).join("") +
      "</div></div>" +
      '<button class="btn btn-burgundy btn-block" id="reserveBtn" data-action="reserve" data-id="' +
      d.id +
      '" disabled>' +
      esc(t("detailReserve")) +
      "</button>" +
      '<div class="booking-rules">' +
      [1, 2, 3].map((i) => "<div>" + icon("check", 14) + esc(t("detailRule" + i)) + "</div>").join("") +
      "</div></div></aside></div></section>"
    );
    updateBookingBox(d);
  };

  P.refreshDetailCalendar = function (d, action, day) {
    if (action === "cal-prev") {
      bookingCal.month = new Date(bookingCal.month.getFullYear(), bookingCal.month.getMonth() - 1, 1);
    } else if (action === "cal-next") {
      bookingCal.month = new Date(bookingCal.month.getFullYear(), bookingCal.month.getMonth() + 1, 1);
    } else if (action === "day") {
      if (!bookingCal.checkIn || (bookingCal.checkIn && bookingCal.checkOut) || day <= bookingCal.checkIn) {
        bookingCal.checkIn = day;
        bookingCal.checkOut = "";
      } else {
        if (!S.isRangeFree(d.id, bookingCal.checkIn, day)) {
          toast(t("detailDatesBusy"), "error");
          return;
        }
        bookingCal.checkOut = day;
      }
    }
    P.refreshCalendar(d);
  };

  P.bookingData = function () {
    return { checkIn: bookingCal.checkIn, checkOut: bookingCal.checkOut };
  };

  /* ---------------- favorites & bookings ---------------- */
  P.favorites = function () {
    const list = S.state.favorites.map((id) => S.listingById(id)).filter(Boolean);
    mount(
      '<section class="page-head container"><div class="eyebrow">' +
      esc(t("brandTagline")) +
      '</div><h1>' +
      esc(t("favTitle")) +
      '</h1><p class="muted">' +
      esc(t("favSubtitle")) +
      "</p></section>" +
      '<section class="container section-sm">' +
      (list.length
        ? '<div class="cards-grid">' + list.map((d) => P.dachaCard(d)).join("") + "</div>"
        : emptyState(t("favEmpty"), t("favEmptyText"), link("#/catalog", '<span class="btn btn-dark">' + esc(t("bookExplore")) + "</span>"))) +
      "</section>"
    );
  };

  P.bookings = function () {
    const u = S.state.currentUser;
    if (!u) {
      mount(
        '<section class="page-head container"><div class="eyebrow">' +
        esc(t("brandTagline")) +
        '</div><h1>' +
        esc(t("bookTitle")) +
        '</h1><p class="muted">' +
        esc(t("bookSubtitle")) +
        "</p></section>" +
        '<section class="container section-sm">' +
        emptyState(t("authTitle"), t("authSubtitle"), '<button class="btn btn-dark" data-action="auth-open">' + esc(t("navLogin")) + "</button>") +
        "</section>"
      );
      return;
    }
    const list = S.state.bookings.filter((b) => b.userId === u.id);
    const groups = {
      upcoming: list.filter((b) => b.status === "confirmed"),
      past: list.filter((b) => b.status === "completed"),
      cancelled: list.filter((b) => b.status === "cancelled"),
    };
    const card = (b) => {
      const d = S.listingById(b.dachaId);
      return (
        '<div class="booking-card"><div class="booking-card-img">' +
        img((d && d.images && d.images[0]) || "", b.dachaName, "") +
        '</div><div class="booking-card-body"><div class="booking-card-top"><span class="status-badge ' +
        (b.status === "cancelled" ? "bad" : "ok") +
        '">' +
        esc(t(b.status === "cancelled" ? "bookStatusCancelled" : b.status === "completed" ? "bookPast" : "bookStatusPaid")) +
        '</span><span class="booking-ref">' +
        esc(b.reference) +
        "</span></div><h3>" +
        esc(b.dachaName) +
        '</h3><div class="booking-card-meta"><span>' +
        icon("calendar", 15) +
        S.dateShort(b.checkIn) +
        " — " +
        S.dateShort(b.checkOut) +
        '</span><span>' +
        icon("users", 15) +
        b.guests +
        "</span><span>" +
        icon("wallet", 15) +
        esc(S.money(b.dueNow)) +
        '</span></div><div class="booking-card-actions">' +
        link("#/dacha/" + b.dachaId, esc(t("aiOpenDacha")), "btn btn-outline btn-sm") +
        (b.status === "confirmed" ? '<button class="btn btn-ghost btn-sm" data-action="cancel-booking" data-id="' + b.id + '">' + esc(t("bookCancel")) + "</button>" : "") +
        "</div></div></div>"
      );
    };
    const section = (key) =>
      '<div class="booking-group"><h2>' +
      esc(t("book" + key.charAt(0).toUpperCase() + key.slice(1))) +
      ' <span>' +
      groups[key].length +
      "</span></h2>" +
      (groups[key].length ? groups[key].map(card).join("") : '<p class="muted">' + esc(t("bookNoTitle")) + "</p>") +
      "</div>";

    mount(
      '<section class="page-head container"><div class="eyebrow">' +
      esc(t("brandTagline")) +
      '</div><h1>' +
      esc(t("bookTitle")) +
      '</h1><p class="muted">' +
      esc(t("bookSubtitle")) +
      "</p></section>" +
      '<section class="container section-sm">' +
      (list.length
        ? section("upcoming") + section("past") + section("cancelled")
        : emptyState(t("bookNoTitle"), t("bookNoText"), link("#/catalog", '<span class="btn btn-dark">' + esc(t("bookExplore")) + "</span>"))) +
      "</section>"
    );
  };

  P.about = function () {
    mount(
      '<section class="about-hero"><div class="container"><div class="eyebrow">' +
      esc(t("navAbout")) +
      '</div><h1>' +
      esc(t("aboutTitle")) +
      '</h1><p>' +
      esc(t("aboutText")) +
      "</p></div></section>" +
      '<section class="section"><div class="container why-grid"><div class="why-intro"><div class="eyebrow">' +
      esc(t("whyEyebrow")) +
      '</div><h2>' +
      esc(t("whyTitle")) +
      "</h2></div><div class=\"why-items\">" +
      [1, 2, 3, 4].map(
        (i) =>
          '<div class="why-item"><span class="why-num">0' +
          i +
          "</span><div><h3>" +
          esc(t("why" + i + "Title")) +
          "</h3><p>" +
          esc(t("why" + i + "Text")) +
          "</p></div></div>"
      ).join("") +
      "</div></div></section>"
    );
  };

  P.notFound = function () {
    mount(emptyState("404", t("catNoResultsText"), link("#/", '<span class="btn btn-dark">' + esc(t("navHome")) + "</span>")));
  };

  /* ---------------- shared modals ---------------- */
  function tgAuth(onSuccess) {
    const tg = IUN.tg;
    const tgName = (tg.user && (tg.user.first_name || tg.user.username)) || "";
    const signIn = (phone, name) => {
      const res = S.login(phone, name || tgName || "Mehmon");
      if (res.blocked) return toast(t("admBlock"), "error");
      if (tg.savePhone) tg.savePhone(phone);
      closeModal();
      toast(t("toastWelcome"));
      if (onSuccess) onSuccess(res.user);
      else IUN.app.render();
    };

    if (tg.phone) return signIn(tg.phone);

    openModal(
      '<div class="modal-head"><div class="modal-logo">IUN</div><h3>' +
        esc(t("tgAuthTitle")) +
        '</h3><p class="muted">' +
        esc(t("tgAuthHint")) +
        '</p></div><div class="modal-body"><form id="tgAuthForm"><label class="field">' +
        esc(t("authName")) +
        '<input class="input" id="tgName" placeholder="' +
        esc(t("authNamePh")) +
        '" value="' +
        esc(tgName) +
        '"></label><label class="field">' +
        esc(t("authPhone")) +
        '<input class="input" id="tgPhone" type="tel" placeholder="' +
        esc(t("authPhonePh")) +
        '" value="+998 "></label><button class="btn btn-burgundy btn-block" type="submit">' +
        esc(t("tgContinue")) +
        " " +
        icon("arrowRight", 16) +
        '</button><p class="modal-fine">' +
        esc(t("authAgree")) +
        "</p></form></div>"
    );
    document.getElementById("tgAuthForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const phone = document.getElementById("tgPhone").value.trim();
      if (phone.replace(/\D/g, "").length < 12) return toast(t("authInvalidPhone"), "error");
      const name = document.getElementById("tgName").value.trim();
      signIn(phone, name);
    });
  }

  P.authModal = function (onSuccess) {
    if (IUN.tg && IUN.tg.active) return tgAuth(onSuccess);
    const step1 = () => {
      openModal(
        '<div class="modal-head"><div class="modal-logo">IUN</div><h3>' +
          esc(t("authTitle")) +
          '</h3><p class="muted">' +
          esc(t("authSubtitle")) +
          '</p></div><div class="modal-body"><form id="authForm"><label class="field">' +
          esc(t("authPhone")) +
          '<input class="input" id="authPhone" type="tel" placeholder="' +
          esc(t("authPhonePh")) +
          '" value="+998 "></label><button class="btn btn-burgundy btn-block" type="submit">' +
          esc(t("authGetCode")) +
          " " +
          icon("arrowRight", 16) +
          "</button></form></div>"
      );
      document.getElementById("authForm").addEventListener("submit", (e) => {
        e.preventDefault();
        const phone = document.getElementById("authPhone").value.trim();
        if (phone.replace(/\D/g, "").length < 12) return toast(t("authInvalidPhone"), "error");
        step2(phone);
      });
    };
    const step2 = (phone) => {
      openModal(
        '<div class="modal-head"><button class="modal-back" data-action="auth-back">' +
          icon("arrowLeft", 16) +
          "</button><div class=\"modal-logo\">IUN</div><h3>" +
          esc(t("authCodeTitle")) +
          '</h3><p class="muted">' +
          esc(t("authCodeSent", { phone: esc(phone) })) +
          '</p><div class="demo-code">' +
          icon("info", 15) +
          esc(t("authDemoCode")) +
          '</div></div><div class="modal-body"><form id="codeForm"><label class="field">' +
          esc(t("authCodePh")) +
          '<input class="input code-input" id="authCode" inputmode="numeric" maxlength="4" placeholder="0000"></label><label class="field">' +
          esc(t("authName")) +
          '<input class="input" id="authName" placeholder="' +
          esc(t("authNamePh")) +
          '"></label><button class="btn btn-burgundy btn-block" type="submit">' +
          esc(t("authVerify")) +
          "</button><p class=\"modal-fine\">" +
          esc(t("authAgree")) +
          "</p></form></div>"
      );
      document.querySelector('[data-action="auth-back"]').addEventListener("click", step1);
      document.getElementById("codeForm").addEventListener("submit", (e) => {
        e.preventDefault();
        if (document.getElementById("authCode").value.trim() !== "1234") return toast(t("authInvalid"), "error");
        const res = S.login(phone, document.getElementById("authName").value.trim());
        if (res.blocked) return toast(t("admBlock"), "error");
        closeModal();
        toast(t("toastWelcome"));
        if (onSuccess) onSuccess(res.user);
        else IUN.app.render();
      });
    };
    step1();
  };

  P.paymentModal = function (options) {
    const amount = options.amount;
    const title = options.title || t("detailPayWith");
    openModal(
      '<div class="modal-head"><div class="modal-logo">' +
      icon("wallet", 24) +
      '</div><h3>' +
      esc(title) +
      '</h3><p class="muted">' +
      esc(options.subtitle || "") +
      '</p></div><div class="modal-body"><div class="payment-amount">' +
      esc(S.money(amount)) +
      '</div><div class="pay-methods pay-methods-modal">' +
      ["Payme", "Click", "Uzum"].map(
        (p, i) =>
          '<label class="pay-big"><input type="radio" name="payBig" value="' +
          p +
          '"' +
          (i === 0 ? " checked" : "") +
          '><span class="pay-logo pay-' +
          p.toLowerCase() +
          '">' +
          p +
          "</span><span>" +
          icon("checkCircle", 16) +
          "</span></label>"
      ).join("") +
      '</div><p class="modal-fine">' +
      icon("shield", 14) +
      esc(t("demoModeText")) +
      '</p><button class="btn btn-burgundy btn-block" id="payConfirm">' +
      esc(t("toastPaymentDone")) +
      "</button></div>"
    );
    document.getElementById("payConfirm").addEventListener("click", function () {
      const method = document.querySelector('input[name="payBig"]:checked').value;
      const btn = this;
      btn.disabled = true;
      btn.innerHTML = icon("refresh", 17) + " " + esc(t("loading"));
      setTimeout(() => {
        S.addPayment({ method, amount, kind: options.kind || "booking" });
        closeModal();
        toast(t("toastPaymentDone"));
        if (options.onSuccess) options.onSuccess(method);
      }, 800);
    });
  };

  P.reviewModal = function (dachaId) {
    const d = S.listingById(dachaId);
    if (!d) return;
    const savedPhone = (IUN.tg && IUN.tg.phone) || (S.state.currentUser && S.state.currentUser.phone) || "";
    const reviewError = (e) => {
      const msg = String(e && e.message ? e.message : "").toUpperCase();
      if (msg.includes("REVIEW_EXISTS")) return t("reviewErrExists");
      if (msg.includes("STAY_NOT_FINISHED")) return t("reviewErrNotFinished");
      if (msg.includes("BOOKING_CANCELLED")) return t("reviewErrCancelled");
      if (msg.includes("BOOKING_NOT_FOUND")) return t("reviewErrBooking");
      if (msg.includes("PHONE_MISMATCH")) return t("reviewErrPhone");
      return t("reviewErrGeneric");
    };
    openModal(
      '<div class="modal-head"><h3>' +
      esc(t("detailWriteReview")) +
      '</h3><p class="muted">' +
      esc(name(d.name)) +
      '</p></div><div class="modal-body"><form id="reviewForm"><p class="modal-fine">' +
      esc(t("reviewOnlyGuests")) +
      '</p><label class="field">' +
      esc(t("reviewRefLabel")) +
      '<input class="input" id="reviewRef" placeholder="IUN-123456" autocomplete="off" required></label><label class="field">' +
      esc(t("reviewPhoneLabel")) +
      '<input class="input" id="reviewPhone" type="tel" placeholder="+998 90 123 45 67" value="' +
      esc(savedPhone) +
      '" required></label><label class="field">' +
      esc(t("detailYourRating")) +
      '<select id="reviewRating" class="input">' +
      [5, 4, 3, 2, 1].map((n) => '<option value="' + n + '">' + n + " " + icon("star", 12) + "</option>").join("") +
      '</select></label><label class="field">' +
      esc(t("detailReviewPh")) +
      '<textarea id="reviewText" class="input" rows="4" required></textarea></label><button class="btn btn-burgundy btn-block" type="submit">' +
      esc(t("detailSendReview")) +
      "</button></form></div>"
    );
    document.getElementById("reviewForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const reference = document.getElementById("reviewRef").value.trim();
      const phone = document.getElementById("reviewPhone").value.trim();
      const rating = Number(document.getElementById("reviewRating").value);
      const text = document.getElementById("reviewText").value.trim();
      if (!reference) return toast(t("reviewErrBooking"), "error");
      if (phone.replace(/\D/g, "").length < 9) return toast(t("authInvalidPhone"), "error");
      if (text.length < 5) return toast(t("reviewErrShort"), "error");

      const done = () => {
        closeModal();
        toast(t("toastReviewed"));
        if (IUN.remote && IUN.remote.sync) {
          IUN.remote.sync().then(() => IUN.app.render());
        } else {
          IUN.app.render();
        }
      };

      if (IUN.remote && IUN.remote.createReview && d.remote) {
        const btn = document.querySelector("#reviewForm button[type=submit]");
        if (btn) btn.disabled = true;
        try {
          await IUN.remote.createReview({ reference: reference, phone: phone, rating: rating, text: text });
          done();
        } catch (err) {
          if (btn) btn.disabled = false;
          toast(reviewError(err), "error");
        }
        return;
      }

      // Demo fallback (non-Supabase listings only).
      if (!S.state.currentUser) {
        closeModal();
        return P.authModal(() => P.reviewModal(dachaId));
      }
      S.addReview({
        dacha: dachaId,
        dachaName: name(d.name),
        author: S.state.currentUser.name,
        rating: rating,
        text: IUN.data.L(text, text, text),
      });
      done();
    });
  };

  P.galleryModal = function (id, start) {
    const d = S.listingById(id);
    if (!d) return;
    const media = listingMedia(d);
    if (!media.length) return;
    let index = Math.min(Math.max(0, start || 0), media.length - 1);
    const render = () => {
      const root = document.getElementById("modal-root");
      const item = media[index];
      const slide =
        item.type === "video"
          ? '<video class="lb-video" controls autoplay playsinline' +
          (item.poster ? ' poster="' + esc(item.poster) + '"' : "") +
          '><source src="' +
          esc(item.url) +
          '" type="video/mp4"></video>'
          : img(item.url, name(d.name), "lb-img", true);
      root.innerHTML =
        '<div class="lightbox" id="lightbox"><button class="lb-close" data-action="lb-close">' +
        icon("x", 24) +
        '</button><button class="lb-nav lb-prev" data-action="lb-prev">' +
        icon("left", 26) +
        '</button>' +
        slide +
        '<button class="lb-nav lb-next" data-action="lb-next">' +
        icon("right", 26) +
        '</button><div class="lb-count">' +
        (index + 1) +
        " / " +
        media.length +
        "</div></div>";
      document.body.classList.add("modal-open");
      root.querySelectorAll("[data-action]").forEach((b) =>
        b.addEventListener("click", () => {
          const a = b.dataset.action;
          if (a === "lb-close") {
            document.getElementById("modal-root").innerHTML = "";
            document.body.classList.remove("modal-open");
          } else {
            index = (index + (a === "lb-next" ? 1 : -1) + media.length) % media.length;
            render();
          }
        })
      );
    };
    render();
  };

  P.expose = { filteredDachas, regionOf, name };
})();
