/* IUN Rent-Holiday — Telegram Mini App bridge
   Loaded before the site scripts: it fixes Telegram's init-data hash so the
   site's own hash router keeps working, and remembers who opened the app. */
(function () {
  const IUN = (window.IUN = window.IUN || {});
  const tg = window.Telegram && window.Telegram.WebApp;
  const user = tg && tg.initDataUnsafe ? tg.initDataUnsafe.user || null : null;
  const inTelegram = !!(tg && (tg.initData || user));

  const startParam = String((tg && tg.initDataUnsafe && tg.initDataUnsafe.start_param) || "");
  const params = new URLSearchParams(location.search);
  let page = params.get("page") || "";
  let id = params.get("id") || "";

  // Support t.me/<bot>/<app>?startapp=dacha_<id> links too.
  if (!page && startParam) {
    const match = /^dacha[_-](.+)$/.exec(startParam);
    if (match) {
      page = "dacha";
      id = match[1];
    } else if (/^(catalog|bookings|favorites|map|about|ai)$/.test(startParam)) {
      page = startParam;
    }
  }

  const allowed = new Set(["catalog", "bookings", "favorites", "map", "about", "ai"]);
  let target = "";
  if (page === "dacha" && id) target = "#/dacha/" + encodeURIComponent(id);
  else if (allowed.has(page)) target = "#/" + page;

  // Telegram appends "#tgWebAppData=..." to the URL. Replace it so the
  // site's hash router sees a real route and the BackButton works.
  if (target) {
    history.replaceState(null, "", location.pathname + location.search + target);
  } else if ((location.hash || "").indexOf("tgWebAppData=") >= 0) {
    history.replaceState(null, "", location.pathname + location.search + "#/");
  }

  if (!inTelegram) {
    IUN.tg = { active: false };
    return;
  }

  let savedPhone = "";
  try {
    savedPhone = localStorage.getItem("iun_tg_phone") || "";
  } catch (e) {
    /* private mode — ignore */
  }

  IUN.tg = {
    active: true,
    app: tg,
    user,
    startParam,
    phone: savedPhone,
    savePhone(phone) {
      this.phone = phone;
      try {
        localStorage.setItem("iun_tg_phone", phone);
      } catch (e) {
        /* ignore */
      }
    },
  };

  document.documentElement.classList.add("tg-app");

  try {
    tg.ready();
    tg.expand();
    if (tg.setHeaderColor) tg.setHeaderColor("#ffffff");
    if (tg.setBackgroundColor) tg.setBackgroundColor("#ffffff");
  } catch (e) {
    console.warn("Telegram WebApp init:", e.message);
  }

  // Telegram's BackButton mirrors the site's hash navigation.
  try {
    const syncBack = function () {
      const hash = location.hash || "#/";
      if (!tg.BackButton) return;
      if (hash && hash !== "#/" && hash !== "#") tg.BackButton.show();
      else tg.BackButton.hide();
    };
    if (tg.BackButton) {
      tg.BackButton.onClick(function () {
        const hash = location.hash || "#/";
        if (hash && hash !== "#/" && hash !== "#") location.hash = "#/";
        else tg.close();
      });
    }
    window.addEventListener("hashchange", syncBack);
    setTimeout(syncBack, 0);
  } catch (e) {
    /* older clients */
  }

  // Subtle native feedback on taps.
  document.addEventListener(
    "click",
    function (e) {
      if (!e.target || !e.target.closest) return;
      if (e.target.closest("button, [data-link], [data-action]")) {
        try {
          if (tg.HapticFeedback) tg.HapticFeedback.impactOccurred("light");
        } catch (err) {
          /* ignore */
        }
      }
    },
    true
  );
})();
