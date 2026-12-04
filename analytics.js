/* IUN Rent-Holiday — Yandex Metrika (optional).
   Set IUN.config.metrikaId in js/config.js to enable. No ID = no tracking. */
(function () {
  const IUN = (window.IUN = window.IUN || {});
  const cfg = IUN.config || {};
  const id = String(cfg.metrikaId || "").trim();
  if (!id) return;

  (function (m, e, t, r, i, k, a) {
    m[i] =
      m[i] ||
      function () {
        (m[i].a = m[i].a || []).push(arguments);
      };
    m[i].l = 1 * new Date();
    for (var j = 0; j < document.scripts.length; j++) {
      if (document.scripts[j].src === r) return;
    }
    k = e.createElement(t);
    a = e.getElementsByTagName(t)[0];
    k.async = 1;
    k.src = r;
    a.parentNode.insertBefore(k, a);
  })(window, document, "script", "https://mc.yandex.ru/metrika/tag.js", "ym");

  window.ym(id, "init", {
    clickmap: true,
    trackLinks: true,
    accurateTrackBounce: true,
  });

  // The site is a hash router, so send a pageview on every route change.
  let last = location.hash || "#/";
  window.addEventListener("hashchange", function () {
    const next = location.hash || "#/";
    if (next === last) return;
    last = next;
    try {
      window.ym(id, "hit", location.pathname + location.search + next, { title: document.title });
    } catch (e) {
      /* analytics must never break the site */
    }
  });
})();
