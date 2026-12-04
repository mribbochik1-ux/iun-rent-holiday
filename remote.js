/* IUN Rent-Holiday — Supabase adapter.
   - Public site: reads approved listings, busy dates, creates guest bookings.
   - Admin console: password login (Supabase Auth) + listing moderation.
   Uses only the public anon key. RLS decides what is readable/writable. */
(function () {
  const IUN = (window.IUN = window.IUN || {});
  const cfg = IUN.config || {};
  const base = String(cfg.supabaseUrl || "").replace(/\/+$/, "");

  function headers(token) {
    const h = { apikey: cfg.supabaseAnonKey };
    h.Authorization = "Bearer " + (token || cfg.supabaseAnonKey);
    return h;
  }

  async function request(method, path, options) {
    const opts = options || {};
    const h = headers(opts.token);
    if (opts.body !== undefined) h["Content-Type"] = "application/json";
    if (opts.prefer) h.Prefer = opts.prefer;
    const res = await fetch(base + path, {
      method: method,
      headers: h,
      body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
    });
    const text = await res.text();
    let data = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = text;
    }
    if (!res.ok) {
      const err = new Error(
        (data && (data.message || data.error_description || data.msg)) ||
          path.split("?")[0] + " HTTP " + res.status
      );
      err.code = (data && (data.code || data.error)) || "";
      err.status = res.status;
      throw err;
    }
    return data;
  }

  function get(query, token) {
    return request("GET", "/rest/v1/" + query, { token: token });
  }

  function rpc(name, args, token) {
    return request("POST", "/rest/v1/rpc/" + name, { token: token, body: args || {} });
  }

  let knownAmenities = null;

  function amenitySet() {
    if (knownAmenities) return knownAmenities;
    const list = (IUN.data && IUN.data.AMENITIES) || [];
    knownAmenities = new Set(list.map((a) => a.id));
    return knownAmenities;
  }

  function pickName(row, lang) {
    const v = row["name_" + lang] || "";
    return v || row.name_uz || "";
  }

  function pickDescription(row, lang) {
    return row["description_" + lang] || row.description_uz || "";
  }

  function mapListing(row, amenityIds, ownerName) {
    const valid = amenitySet();
    const media = Array.isArray(row.media) ? row.media.filter((m) => m && m.url) : [];
    const year = row.created_at ? new Date(row.created_at).getFullYear() : "";
    return {
      id: row.id,
      name: [pickName(row, "uz"), pickName(row, "ru"), pickName(row, "en")],
      description: [
        pickDescription(row, "uz"),
        pickDescription(row, "ru"),
        pickDescription(row, "en"),
      ],
      region: row.region_id,
      type: row.property_type,
      price: Number(row.price_per_night) || 0,
      guests: Number(row.capacity) || 1,
      rating: row.rating == null ? 5 : Number(row.rating),
      reviewsCount: Number(row.reviews_count) || 0,
      amenities: (amenityIds || []).filter((id) => valid.has(id)),
      images: Array.isArray(row.images) ? row.images.filter(Boolean) : [],
      videos: Array.isArray(row.videos) ? row.videos.filter(Boolean) : [],
      videoPosters: Array.isArray(row.video_posters) ? row.video_posters.filter(Boolean) : [],
      media: media,
      host: {
        name: ownerName || "IUN",
        telegram: row.telegram || "",
        whatsapp: row.whatsapp || "",
        since: year || "",
      },
      plan: row.plan || "free",
      status: row.status,
      featured: !!row.featured,
      createdAt: (row.created_at || "").slice(0, 10),
      blocked: Array.isArray(row.blocked_dates) ? row.blocked_dates : [],
      remote: true,
      source: row.source || "web",
    };
  }

  function addDays(iso, n) {
    const d = new Date(iso + "T00:00:00Z");
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
  }

  function expandRange(checkIn, checkOut) {
    const out = [];
    let cur = checkIn;
    let guard = 0;
    while (cur && cur < checkOut && guard++ < 400) {
      out.push(cur);
      cur = addDays(cur, 1);
    }
    return out;
  }

  async function sync() {
    if (!base || !cfg.supabaseAnonKey) return 0;
    const S = IUN.store;
    if (!S) return 0;

    try {
      const [dachas, links, owners, busy, reviews] = await Promise.all([
        get("dachas?select=*&status=eq.approved&order=featured.desc,created_at.desc"),
        get("dacha_amenities?select=dacha_id,amenity_id"),
        get("public_owners?select=id,name"),
        rpc("busy_ranges").catch(() => []),
        get("public_reviews?select=dacha_id,rating,text,author_name,created_at&order=created_at.desc&limit=300").catch(
          () => []
        ),
      ]);

      const amenitiesByDacha = {};
      (links || []).forEach((link) => {
        (amenitiesByDacha[link.dacha_id] = amenitiesByDacha[link.dacha_id] || []).push(link.amenity_id);
      });
      const ownerName = {};
      (owners || []).forEach((o) => {
        ownerName[o.id] = o.name;
      });

      // Confirmed bookings from every device, merged into the listing calendar.
      const busyByDacha = {};
      (busy || []).forEach((b) => {
        const days = expandRange(
          String(b.check_in || "").slice(0, 10),
          String(b.check_out || "").slice(0, 10)
        );
        if (days.length) {
          busyByDacha[b.dacha_id] = (busyByDacha[b.dacha_id] || []).concat(days);
        }
      });

      const remote = (dachas || []).map((row) => {
        const item = mapListing(row, amenitiesByDacha[row.id], ownerName[row.owner_id]);
        if (busyByDacha[row.id]) {
          item.blocked = Array.from(new Set(item.blocked.concat(busyByDacha[row.id])));
        }
        item.reviews = (reviews || [])
          .filter((r) => r.dacha_id === row.id)
          .map((r) => ({
            id: r.id,
            author: r.author_name || "Mehmon",
            rating: Number(r.rating) || 5,
            text: r.text || "",
            date: String(r.created_at || "").slice(0, 10),
            remote: true,
          }));
        return item;
      });

      // Real Supabase listings only — the demo seed is intentionally not shown.
      S.state.listings = remote;
      S.save();
      return remote.length;
    } catch (e) {
      console.warn("IUN remote sync failed:", e.message);
      return 0;
    }
  }

  /* ---------------- bookings ---------------- */
  async function createBooking(input) {
    const data = await rpc("create_booking", {
      p_dacha_id: input.dachaId,
      p_check_in: input.checkIn,
      p_check_out: input.checkOut,
      p_guests: input.guests,
      p_name: input.name || "",
      p_phone: input.phone || "",
      p_method: input.method || "Payme",
    });
    return data || {};
  }

  async function cancelBooking(reference, phone) {
    return rpc("cancel_booking", { p_reference: reference, p_phone: phone || "" });
  }

  async function createReview(input) {
    const data = await rpc("create_review", {
      p_reference: input.reference,
      p_phone: input.phone || "",
      p_rating: input.rating,
      p_text: input.text || "",
    });
    return data || {};
  }

  /* ---------------- admin ---------------- */
  async function adminLogin(email, password) {
    const data = await request("POST", "/auth/v1/token?grant_type=password", {
      body: { email: email, password: password },
    });
    const profile = await get(
      "profiles?select=id,name,role,status&id=eq." + encodeURIComponent(data.user.id),
      data.access_token
    );
    const me = Array.isArray(profile) ? profile[0] : null;
    if (!me || me.role !== "admin" || me.status !== "active") {
      throw new Error("NOT_ADMIN");
    }
    return { token: data.access_token, user: me };
  }

  async function adminListings(token) {
    const rows = await get("dachas?select=*&order=created_at.desc", token);
    return (rows || []).map((row) => mapListing(row, [], ""));
  }

  async function adminSetStatus(token, id, status, adminId) {
    return request("PATCH", "/rest/v1/dachas?id=eq." + encodeURIComponent(id), {
      token: token,
      body: { status: status, reviewed_at: new Date().toISOString(), reviewed_by: adminId || null },
      prefer: "return=minimal",
    });
  }

  IUN.remote = {
    sync: sync,
    createBooking: createBooking,
    cancelBooking: cancelBooking,
    createReview: createReview,
    adminLogin: adminLogin,
    adminListings: adminListings,
    adminSetStatus: adminSetStatus,
    mapListing: mapListing,
  };
})();
