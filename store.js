/* IUN Rent-Holiday — local state, persistence and actions (demo backend) */
(function () {
  const IUN = (window.IUN = window.IUN || {});
  const { t, getLang } = IUN.i18n;
  const { DACHA_SEED, REVIEW_SEED, AMENITIES, PLANS } = IUN.data;

  const KEY = "iun_rent_holiday_v2";

  const defaultState = () => ({
    listings: [],
    amenities: JSON.parse(JSON.stringify(AMENITIES)),
    reviews: JSON.parse(JSON.stringify(REVIEW_SEED)),
    favorites: [],
    bookings: [],
    users: [
      { id: "u_admin", name: "IUN Admin", phone: "+998900000000", role: "admin", status: "active", joined: "2025-01-01" },
      { id: "u_owner", name: "Aziz", phone: "+998901234567", role: "owner", status: "active", joined: "2026-01-12" },
      { id: "u_client", name: "Elina", phone: "+998905551122", role: "client", status: "active", joined: "2026-03-04" },
    ],
    payments: [],
    subscriptions: [
      { id: "s1", user: "u_owner", plan: "premium", since: "2026-01-12", amount: 399000, status: "active" },
      { id: "s2", user: "u_client", plan: "free", since: "2026-03-04", amount: 0, status: "active" },
    ],
    activity: [],
    currentUser: null,
    planByUser: { u_owner: "premium", u_client: "free" },
    filters: { region: "", minPrice: 0, maxPrice: 100000000, guests: 1, amenities: [], type: "", rating: 0, sort: "recommended", query: "" },
    aiMessages: [],
  });

  let state;

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      state = raw ? { ...defaultState(), ...JSON.parse(raw) } : defaultState();
    } catch (e) {
      state = defaultState();
    }
    if (state.filters && state.filters.maxPrice === 3000000) state.filters.maxPrice = 100000000;
    // migrate legacy amenity ids from earlier demo data
    (state.listings || []).forEach((l) => {
      l.amenities = (l.amenities || []).map((a) => (a === "Jacuzzi" ? "jacuzzi" : a));
    });
    return state;
  }

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (e) {
      console.warn("IUN: storage unavailable", e);
    }
  }

  function reset() {
    state = defaultState();
    save();
  }

  const uid = (prefix) => prefix + "_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  function localName(entry, index) {
    if (!entry) return "";
    if (Array.isArray(entry)) return entry[getLang() === "ru" ? 1 : getLang() === "en" ? 2 : 0] || entry[0];
    if (typeof entry === "object") return entry.name ? entry.name[index ?? (getLang() === "ru" ? 1 : getLang() === "en" ? 2 : 0)] : "";
    return String(entry);
  }

  const langIndex = () => (getLang() === "ru" ? 1 : getLang() === "en" ? 2 : 0);

  function money(n) {
    const formatted = new Intl.NumberFormat(getLang() === "ru" ? "ru-RU" : getLang() === "en" ? "en-US" : "uz-UZ").format(Math.round(n || 0));
    return formatted + " " + t("currency");
  }

  const LOCALES = { uz: "uz-UZ", ru: "ru-RU", en: "en-US" };

  function date(iso, opts) {
    if (!iso) return "—";
    const d = new Date(iso);
    if (isNaN(d)) return iso;
    return d.toLocaleDateString(LOCALES[getLang()] || "uz-UZ", opts || { day: "numeric", month: "short", year: "numeric" });
  }

  function dateShort(iso) {
    return date(iso, { day: "numeric", month: "short" });
  }

  function isoDate(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + day;
  }

  function addDays(iso, n) {
    const d = new Date(iso + "T12:00:00");
    d.setDate(d.getDate() + n);
    return isoDate(d);
  }

  function nightsBetween(a, b) {
    if (!a || !b) return 0;
    return Math.max(0, Math.round((new Date(b) - new Date(a)) / 86400000));
  }

  function bookingDates(checkIn, checkOut) {
    const out = [];
    let cur = checkIn;
    let guard = 0;
    while (cur && cur < checkOut && guard++ < 366) {
      out.push(cur);
      cur = addDays(cur, 1);
    }
    return out;
  }

  function blockedDatesFor(dachaId) {
    const d = state.listings.find((l) => l.id === dachaId);
    const set = new Set((d && d.blocked) || []);
    state.bookings.forEach((b) => {
      if (b.dachaId === dachaId && b.status !== "cancelled") {
        bookingDates(b.checkIn, b.checkOut).forEach((x) => set.add(x));
      }
    });
    return set;
  }

  function isRangeFree(dachaId, checkIn, checkOut) {
    if (!checkIn || !checkOut || nightsBetween(checkIn, checkOut) <= 0) return false;
    const blocked = blockedDatesFor(dachaId);
    return bookingDates(checkIn, checkOut).every((x) => !blocked.has(x));
  }

  /* ---------- actions ---------- */
  function toggleFavorite(id) {
    const i = state.favorites.indexOf(id);
    if (i >= 0) state.favorites.splice(i, 1);
    else state.favorites.push(id);
    save();
    return i < 0;
  }

  function isFavorite(id) {
    return state.favorites.includes(id);
  }

  function addBooking(booking) {
    const b = { id: uid("b"), reference: "IUN-" + Math.floor(100000 + Math.random() * 899999), created: isoDate(new Date()), status: "confirmed", ...booking };
    b.blockedDates = bookingDates(b.checkIn, b.checkOut);
    const d = state.listings.find((l) => l.id === b.dachaId);
    if (d) d.blocked = Array.from(new Set([...(d.blocked || []), ...b.blockedDates]));
    state.bookings.unshift(b);
    addActivity("booking", b.dachaName, b.total);
    if (!state.users.find((u) => u.id === b.userId)) {
      state.users.push({ id: b.userId, name: b.userName, phone: b.phone, role: "client", status: "active", joined: isoDate(new Date()) });
    }
    save();
    return b;
  }

  function cancelBooking(id) {
    const b = state.bookings.find((x) => x.id === id);
    if (b) {
      b.status = "cancelled";
      const d = state.listings.find((l) => l.id === b.dachaId);
      const dates = b.blockedDates || bookingDates(b.checkIn, b.checkOut);
      const stillBooked = new Set();
      state.bookings.forEach((x) => {
        if (x.id !== id && x.status !== "cancelled") bookingDates(x.checkIn, x.checkOut).forEach((dt) => stillBooked.add(dt));
      });
      if (d) d.blocked = (d.blocked || []).filter((x) => !dates.includes(x) || stillBooked.has(x));
      save();
    }
    return b;
  }

  function addReview(review) {
    state.reviews.unshift({ id: uid("r"), date: isoDate(new Date()), ...review });
    const d = state.listings.find((l) => l.id === review.dacha);
    if (d) {
      const all = state.reviews.filter((r) => r.dacha === d.id);
      d.reviewsCount = all.length;
      d.rating = Math.round((all.reduce((sum, r) => sum + r.rating, 0) / all.length) * 10) / 10;
    }
    addActivity("review", review.dachaName, 0);
    save();
  }

  function submitListing(data) {
    const listing = {
      id: uid("d"),
      status: "pending",
      rating: 5,
      reviewsCount: 0,
      featured: false,
      createdAt: isoDate(new Date()),
      blocked: [],
      plan: currentPlanId(),
      ...data,
    };
    state.listings.unshift(listing);
    addActivity("listing", listing.name[langIndex()], 0);
    save();
    return listing;
  }

  function updateListing(id, data) {
    const d = state.listings.find((l) => l.id === id);
    if (d) {
      Object.assign(d, data);
      save();
    }
    return d;
  }

  function deleteListing(id) {
    state.listings = state.listings.filter((l) => l.id !== id);
    save();
  }

  function setListingStatus(id, status) {
    const d = state.listings.find((l) => l.id === id);
    if (d) {
      d.status = status;
      addActivity(status === "approved" ? "approve" : "reject", d.name[langIndex()], 0);
      save();
    }
    return d;
  }

  function addAmenity(amenity) {
    state.amenities.push(amenity);
    addActivity("amenity", amenity.name[langIndex()], 0);
    save();
  }

  function deleteAmenity(id) {
    state.amenities = state.amenities.filter((a) => a.id !== id);
    state.listings.forEach((l) => {
      l.amenities = (l.amenities || []).filter((a) => a !== id);
    });
    save();
  }

  function choosePlan(planId) {
    const user = state.currentUser;
    if (!user) return;
    state.planByUser[user.id] = planId;
    state.subscriptions.unshift({
      id: uid("s"),
      user: user.id,
      plan: planId,
      since: isoDate(new Date()),
      amount: (PLANS.find((p) => p.id === planId) || {}).price || 0,
      status: "active",
    });
    state.users.forEach((u) => {
      if (u.id === user.id && u.role === "client") u.role = "owner";
    });
    addActivity("plan", planId, (PLANS.find((p) => p.id === planId) || {}).price || 0);
    save();
  }

  function currentPlanId() {
    return (state.currentUser && state.planByUser[state.currentUser.id]) || "free";
  }

  function addPayment(payment) {
    state.payments.unshift({ id: uid("p"), date: isoDate(new Date()), status: "success", ...payment });
    save();
  }

  function addActivity(type, label, amount) {
    state.activity.unshift({ id: uid("a"), type, label, amount, date: isoDate(new Date()), user: state.currentUser ? state.currentUser.name : "Guest" });
    state.activity = state.activity.slice(0, 60);
  }

  function login(phone, name) {
    let user = state.users.find((u) => u.phone === phone);
    if (!user) {
      user = { id: uid("u"), name: name || phone.slice(-4), phone, role: "client", status: "active", joined: isoDate(new Date()) };
      state.users.push(user);
      state.planByUser[user.id] = "free";
    }
    if (user.status === "blocked") return { blocked: true };
    state.currentUser = user;
    addActivity("login", user.name, 0);
    save();
    return { user };
  }

  function logout() {
    state.currentUser = null;
    save();
  }

  function previewRole(role) {
    const map = { client: "u_client", owner: "u_owner", admin: "u_admin" };
    const u = state.users.find((x) => x.id === map[role]);
    if (u) {
      state.currentUser = u;
      save();
    }
  }

  function blockUser(id) {
    const u = state.users.find((x) => x.id === id);
    if (u) {
      u.status = u.status === "blocked" ? "active" : "blocked";
      if (u.status === "blocked" && state.currentUser && state.currentUser.id === id) state.currentUser = null;
      save();
    }
  }

  function setUserRole(id, role) {
    const u = state.users.find((x) => x.id === id);
    if (u) {
      u.role = role;
      save();
    }
  }

  function approvedListings() {
    return state.listings.filter((l) => l.status === "approved");
  }

  function listingById(id) {
    return state.listings.find((l) => l.id === id);
  }

  function reviewsFor(id) {
    return state.reviews.filter((r) => r.dacha === id);
  }

  IUN.store = {
    get state() { return state; },
    load, save, reset, uid, localName, langIndex, money, date, dateShort, isoDate, addDays, nightsBetween,
    bookingDates, blockedDatesFor, isRangeFree,
    toggleFavorite, isFavorite, addBooking, cancelBooking, addReview, submitListing, updateListing, deleteListing,
    setListingStatus, addAmenity, deleteAmenity, choosePlan, currentPlanId, addPayment, addActivity, login, logout,
    previewRole, blockUser, setUserRole, approvedListings, listingById, reviewsFor,
  };
})();
