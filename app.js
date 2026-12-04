/* IUN Rent-Holiday — router and global interaction layer */
(function () {
  const IUN = (window.IUN = window.IUN || {});
  const { t } = IUN.i18n;
  const { toast, closeModal, confirmModal } = IUN.ui;
  const S = IUN.store;
  const P = IUN.pages;
  const App = (IUN.app = IUN.app || {});
  let mapPopup = null;
  let currentRoute = "";

  function parseRoute() {
    const hash = (location.hash || "#/").replace(/^#\/?/, "");
    const parts = hash.split("/").filter(Boolean);
    return { path: parts[0] || "home", param: parts[1] || "", extra: parts[2] || "" };
  }

  App.render = function () {
    const r = parseRoute();
    currentRoute = r.path + (r.param ? "/" + r.param : "") + (r.extra ? "/" + r.extra : "");
    document.getElementById("header").innerHTML = P.header();
    document.getElementById("footer").innerHTML = P.footer();

    switch (r.path) {
      case "home": P.home(); break;
      case "catalog": P.catalog(r.param === "map" ? "map" : "list", mapPopup); break;
      case "map": P.mapPage(mapPopup); break;
      case "dacha": P.detail(r.param); break;
      case "favorites": P.favorites(); break;
      case "bookings": P.bookings(); break;
      case "profile": P.profile(); break;
      case "owner": P.owner(); break;
      case "admin": P.admin(); break;
      case "ai": P.aiPage(); break;
      case "about": P.about(); break;
      default: P.notFound();
    }
    document.querySelectorAll(".nav-link").forEach((a) => {
      const href = a.getAttribute("href") || "";
      if (href.replace("#/", "") === r.path) a.classList.add("active");
    });
    const titles = {
      home: t("brandTagline"),
      catalog: t("navDachas"),
      map: t("navMap"),
      favorites: t("navFavorites"),
      bookings: t("navBookings"),
      profile: t("navProfile"),
      owner: t("navOwner"),
      admin: t("adminPanelLabel"),
      ai: t("navAI"),
      about: t("navAbout"),
    };
    let pageTitle = titles[r.path] || t("brandTagline");
    if (r.path === "dacha") {
      const d = S.listingById(r.param);
      if (d) pageTitle = S.localName(d.name);
    }
    document.title = "IUN Rent-Holiday — " + pageTitle;
    closeDropdowns();
  };

  function navigate(href) {
    closeModal();
    if (location.hash === href) App.render();
    else location.hash = href;
  }

  function closeDropdowns() {
    const menu = document.getElementById("mobileNav");
    const profile = document.getElementById("profileMenu");
    const header = document.getElementById("siteHeader");
    if (menu) menu.classList.remove("open");
    if (profile) profile.classList.remove("open");
    if (header) header.classList.remove("menu-open");
  }

  function refreshMap() {
    const r = parseRoute();
    if (r.path === "catalog") P.catalog("map", mapPopup);
    else if (r.path === "map") P.mapPage(mapPopup);
  }

  function reserve(id) {
    if (!S.state.currentUser) return P.authModal(() => reserve(id));
    const d = S.listingById(id);
    if (!d) return;
    const dates = P.bookingData();
    if (!dates.checkIn || !dates.checkOut) return toast(t("detailSelectDates"), "error");
    if (!S.isRangeFree(d.id, dates.checkIn, dates.checkOut)) return toast(t("detailDatesBusy"), "error");
    const nights = S.nightsBetween(dates.checkIn, dates.checkOut);
    const total = nights * d.price + Math.round(nights * d.price * 0.05);
    const dueNow = Math.round(total / 2);
    P.paymentModal({
      amount: dueNow,
      title: t("detailBooking"),
      subtitle: nameOf(d.name) + " · " + S.dateShort(dates.checkIn) + " — " + S.dateShort(dates.checkOut),
      kind: "booking",
      onSuccess: async (method) => {
        const payload = {
          userId: S.state.currentUser.id,
          userName: S.state.currentUser.name,
          phone: S.state.currentUser.phone,
          dachaId: d.id,
          dachaName: nameOf(d.name),
          checkIn: dates.checkIn,
          checkOut: dates.checkOut,
          guests: Math.max(1, Math.min(d.guests || 30, S.state.filters.guests || 1)),
          nights,
          total,
          dueNow,
          method,
        };

        // Save to Supabase. The server recalculates the price and rejects
        // overlapping dates, so two devices cannot book the same night.
        let saved = null;
        try {
          if (IUN.remote && IUN.remote.createBooking) {
            saved = await IUN.remote.createBooking({
              dachaId: d.id,
              checkIn: dates.checkIn,
              checkOut: dates.checkOut,
              guests: payload.guests,
              name: payload.userName,
              phone: payload.phone,
              method,
            });
          }
        } catch (e) {
          const code = String((e && e.message) || "");
          if (code.indexOf("DATES_BUSY") >= 0 || code.indexOf("LISTING_NOT_FOUND") >= 0) {
            toast(t("detailDatesBusy"), "error");
          } else {
            console.warn("Booking not saved:", code);
            toast(t("toastBookingError"), "error");
          }
          return;
        }

        if (saved) {
          if (saved.reference) payload.reference = saved.reference;
          if (Number(saved.total)) payload.total = Number(saved.total);
          if (Number(saved.dueNow)) payload.dueNow = Number(saved.dueNow);
          if (Number(saved.nights)) payload.nights = Number(saved.nights);
        }

        S.addBooking(payload);
        toast(t("toastBooked"));
        navigate("#/bookings");
        if (IUN.remote && IUN.remote.sync) IUN.remote.sync();
      },
    });
  }

  function nameOf(v) {
    return S.localName(v);
  }

  function choosePlan(planId) {
    if (!S.state.currentUser) return P.authModal(() => choosePlan(planId));
    const plan = IUN.data.PLANS.find((p) => p.id === planId);
    if (!plan) return;
    const commit = () => {
      if (plan.price > 0) {
        P.paymentModal({ amount: plan.price, title: t("ownSubsTitle"), subtitle: nameOf(plan.name), kind: "subscription", onSuccess: () => { S.choosePlan(planId); toast(t("toastPlan")); P.setOwnerTab("plan"); App.render(); } });
      } else {
        S.choosePlan(planId);
        toast(t("toastPlan"));
        App.render();
      }
    };
    IUN.panels.smsConfirm(commit);
  }

  /* ---------------- global events ---------------- */
  document.addEventListener("click", (e) => {
    const fav = e.target.closest("[data-fav]");
    if (fav) {
      e.preventDefault();
      e.stopPropagation();
      const added = S.toggleFavorite(fav.dataset.fav);
      toast(t(added ? "toastSaved" : "toastRemoved"));
      document.querySelectorAll('[data-fav="' + fav.dataset.fav + '"]').forEach((b) => b.classList.toggle("active", added));
      return;
    }

    const scroll = e.target.closest("[data-scroll]");
    if (scroll) {
      e.preventDefault();
      e.stopPropagation();
      const track = scroll.closest(".card-media").querySelector(".card-media-track");
      track.scrollBy({ left: Number(scroll.dataset.scroll) * track.clientWidth, behavior: "smooth" });
      return;
    }

    const lightbox = e.target.closest("[data-lightbox]");
    if (lightbox) {
      e.preventDefault();
      P.galleryModal(lightbox.dataset.dacha, Number(lightbox.dataset.lightbox));
      return;
    }

    const day = e.target.closest("[data-day]");
    if (day) {
      const r = parseRoute();
      const d = S.listingById(r.param);
      if (d) P.refreshDetailCalendar(d, "day", day.dataset.day);
      return;
    }

    const actionEl = e.target.closest("[data-action]");
    if (actionEl) {
      const a = actionEl.dataset.action;
      const id = actionEl.dataset.id;
      switch (a) {
        case "toggle-menu":
          document.getElementById("siteHeader").classList.toggle("menu-open");
          document.getElementById("mobileNav").classList.toggle("open");
          return;
        case "toggle-profile":
          document.getElementById("profileMenu").classList.toggle("open");
          return;
        case "auth-open":
          P.authModal();
          return;
        case "logout":
          S.logout();
          toast(t("toastLoggedOut"));
          navigate("#/");
          return;
        case "preview-role": {
          const role = actionEl.dataset.role;
          if (role === "admin") {
            window.location.href = "admin.html";
            return;
          }
          S.previewRole(role);
          toast(t("demoMode"));
          App.render();
          return;
        }
        case "amenity-search":
          S.state.filters.amenities = [actionEl.dataset.id];
          S.state.filters.region = "";
          S.state.filters.query = "";
          S.save();
          navigate("#/catalog");
          return;
        case "clear-filters":
          S.state.filters = { region: "", minPrice: 0, maxPrice: 100000000, guests: 1, amenities: [], type: "", rating: 0, sort: "recommended", query: "", checkin: "", checkout: "" };
          S.save();
          if (parseRoute().path === "catalog") P.catalog(parseRoute().param === "map" ? "map" : "list");
          else App.render();
          return;
        case "guest-plus":
        case "guest-minus": {
          const f = S.state.filters;
          f.guests = Math.max(1, Math.min(20, (Number(f.guests) || 1) + (a === "guest-plus" ? 1 : -1)));
          S.save();
          const c = document.getElementById("guestCount");
          if (c) c.textContent = f.guests;
          P.renderCatalogResults();
          return;
        }
        case "catalog-view":
          mapPopup = null;
          P.catalog(actionEl.dataset.view);
          return;
        case "toggle-filters":
          document.querySelector(".catalog-page").classList.add("filters-open");
          return;
        case "close-filters":
          document.querySelector(".catalog-page").classList.remove("filters-open");
          return;
        case "map-pin":
          mapPopup = id;
          refreshMap();
          return;
        case "map-popup-close":
          mapPopup = null;
          refreshMap();
          return;
        case "reserve": reserve(id); return;
        case "review-open": P.reviewModal(id); return;
        case "gallery-open": P.galleryModal(id); return;
        case "cancel-booking":
          confirmModal(t("bookCancelConfirm"), "", () => {
            const b = S.cancelBooking(id);
            if (b && b.reference && b.phone && IUN.remote && IUN.remote.cancelBooking) {
              IUN.remote.cancelBooking(b.reference, b.phone).catch((e) => {
                console.warn("Remote cancel failed:", e.message);
              });
            }
            toast(t("toastCancelled"));
            App.render();
          }, t("bookCancel"));
          return;
        case "profile-tab": P.setProfileTab(actionEl.dataset.tab); return;
        case "owner-tab": P.setOwnerTab(actionEl.dataset.tab); return;
        case "admin-tab": P.setAdminTab(actionEl.dataset.tab); return;
        case "listing-open": P.listingModal(); return;
        case "edit-listing": P.listingModal(id); return;
        case "delete-listing":
          confirmModal(t("ownDelete"), "", () => { S.deleteListing(id); toast(t("toastDeleted")); P.setOwnerTab("listings"); });
          return;
        case "choose-plan": choosePlan(actionEl.dataset.plan); return;
        case "approve-listing":
          S.setListingStatus(id, "approved");
          toast(t("toastApproved"));
          P.renderAdmin();
          return;
        case "reject-listing":
          S.setListingStatus(id, "rejected");
          toast(t("toastRejected"));
          P.renderAdmin();
          return;
        case "block-user":
          confirmModal(t("admBlock"), "", () => { S.blockUser(id); P.renderAdmin(); });
          return;
        case "amenity-modal": P.amenityModal(); return;
        case "delete-amenity":
          confirmModal(t("admDelete"), "", () => { S.deleteAmenity(id); toast(t("toastDeleted")); P.renderAdmin(); });
          return;
        case "ai-suggest": P.sendAi(actionEl.dataset.text); return;
        case "ai-clear":
          S.state.aiMessages = [];
          S.save();
          P.renderChat();
          return;
        case "cal-prev":
        case "cal-next": {
          const r = parseRoute();
          const d = S.listingById(r.param);
          if (d) P.refreshDetailCalendar(d, a);
          return;
        }
        default: break;
      }
    }

    const linkEl = e.target.closest("[data-link]");
    if (linkEl) {
      e.preventDefault();
      mapPopup = null;
      navigate(linkEl.dataset.link || linkEl.getAttribute("href"));
      return;
    }

    if (!e.target.closest(".profile-wrap")) closeDropdowns();
  });

  document.addEventListener("change", (e) => {
    const el = e.target;
    if (el.id === "langSelect") {
      IUN.i18n.setLang(el.value);
      App.render();
      return;
    }
    if (el.id === "fRegion") { S.state.filters.region = el.value; S.save(); P.renderCatalogResults(); return; }
    if (el.id === "fType") { S.state.filters.type = el.value; S.save(); P.renderCatalogResults(); return; }
    if (el.id === "fRating") { S.state.filters.rating = el.value; S.save(); P.renderCatalogResults(); return; }
    if (el.id === "fCheckin") { S.state.filters.checkin = el.value; S.save(); P.renderCatalogResults(); return; }
    if (el.id === "fCheckout") { S.state.filters.checkout = el.value; S.save(); P.renderCatalogResults(); return; }
    if (el.id === "fSort") { S.state.filters.sort = el.value; S.save(); P.renderCatalogResults(); return; }
    if (el.dataset.amenity) {
      const arr = S.state.filters.amenities;
      const i = arr.indexOf(el.dataset.amenity);
      if (el.checked && i < 0) arr.push(el.dataset.amenity);
      if (!el.checked && i >= 0) arr.splice(i, 1);
      S.save();
      P.renderCatalogResults();
      return;
    }
    if (el.dataset.userRole) { S.setUserRole(el.dataset.userRole, el.value); P.renderAdmin(); return; }
  });

  document.addEventListener("input", (e) => {
    const el = e.target;
    if (el.id === "fMin") { S.state.filters.minPrice = Number(el.value) || 0; S.save(); P.renderCatalogResults(); }
    if (el.id === "fMax") { S.state.filters.maxPrice = Number(el.value) || 100000000; S.save(); P.renderCatalogResults(); }
    if (el.id === "fQuery") { S.state.filters.query = el.value; S.save(); P.renderCatalogResults(); }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeModal();
      closeDropdowns();
      document.querySelector(".catalog-page")?.classList.remove("filters-open");
    }
  });

  window.addEventListener("hashchange", () => {
    closeModal();
    App.render();
  });

  S.load();
  // Inside Telegram the Mini App remembers the phone number, so a returning
  // customer is signed in without an SMS code.
  if (IUN.tg && IUN.tg.active && IUN.tg.user && !S.state.currentUser && IUN.tg.phone) {
    const res = S.login(IUN.tg.phone, IUN.tg.user.first_name || IUN.tg.user.username || "Mehmon");
    if (res && res.blocked) S.logout();
  }
  App.render();
  if (IUN.remote && IUN.remote.sync) {
    IUN.remote.sync().then((count) => {
      if (count > 0) App.render();
    });
  }
})();
