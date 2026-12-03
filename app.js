/* ==========================================================================
   WARISAN EMAS v4 — Interactive Luxury Web Invitation Controller
   - Round Gold Wax Seal -> Frosted Velvet Split Doors Unlock + Auto Music
   - 60fps Starlight Canvas + 3D-Winged Flapping Metallic Gold Butterflies
   - Live Countdown to 4 Disember 2026 + .ics Calendar Export
   - Beri Ucapan kepada Puan Haliza (Persistent Guestbook + WhatsApp Share)
   ========================================================================== */

(function () {
  "use strict";

  const coverOverlay = document.getElementById("coverOverlay");
  const openSealBtn = document.getElementById("openSealBtn");
  const replayCoverBtn = document.getElementById("replayCoverBtn");
  const invitationStage = document.getElementById("invitationStage");
  const bottomNav = document.getElementById("bottomNav");
  const bgMusic = document.getElementById("bgMusic");
  const musicToggleBtn = document.getElementById("musicToggleBtn");
  const iconPlay = document.getElementById("iconPlay");
  const iconPause = document.getElementById("iconPause");
  const musicLabel = document.getElementById("musicLabel");
  const toastEl = document.getElementById("toast");

  let isMusicPlaying = false;
  let toastTimer = null;

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 3600);
  }

  function updateMusicUI(playing) {
    isMusicPlaying = playing;
    iconPlay.classList.toggle("is-hidden", playing);
    iconPause.classList.toggle("is-hidden", !playing);
    musicLabel.textContent = playing ? "Henti" : "Muzik";
  }

  function fadeInMusic() {
    bgMusic.volume = 0.0;
    const playPromise = bgMusic.play();
    if (playPromise && typeof playPromise.then === "function") {
      playPromise
        .then(() => {
          updateMusicUI(true);
          let v = 0;
          const ramp = setInterval(() => {
            v = Math.min(0.85, v + 0.05);
            bgMusic.volume = v;
            if (v >= 0.85) clearInterval(ramp);
          }, 80);
        })
        .catch(() => updateMusicUI(false));
    }
  }

  /* ------------------------------------------------------------------------
     1. ROUND WAX SEAL -> OPEN FROSTED VELVET DOORS
     ------------------------------------------------------------------------ */
  function openInvitation() {
    coverOverlay.classList.add("opened");
    document.body.classList.remove("locked");
    invitationStage.setAttribute("aria-hidden", "false");
    setTimeout(() => bottomNav.classList.add("visible"), 700);
    fadeInMusic();
    spawnButterflyBurst(3);
  }

  function closeInvitation() {
    window.scrollTo({ top: 0, behavior: "smooth" });
    bottomNav.classList.remove("visible");
    setTimeout(() => {
      coverOverlay.classList.remove("opened");
      document.body.classList.add("locked");
      invitationStage.setAttribute("aria-hidden", "true");
    }, 350);
  }

  openSealBtn.addEventListener("click", openInvitation);
  replayCoverBtn.addEventListener("click", closeInvitation);

  musicToggleBtn.addEventListener("click", () => {
    if (isMusicPlaying) {
      bgMusic.pause();
      updateMusicUI(false);
    } else {
      fadeInMusic();
    }
  });

  /* ------------------------------------------------------------------------
     2. SCROLL REVEAL + ACTIVE NAV HIGHLIGHT
     ------------------------------------------------------------------------ */
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add("visible");
      });
    },
    { threshold: 0.14 }
  );
  document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

  const navLinks = document.querySelectorAll(".bottom-nav a.nav-item");
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          navLinks.forEach((a) => a.classList.toggle("active", a.dataset.section === id));
        }
      });
    },
    { threshold: 0.45 }
  );
  ["utama", "potret", "butiran", "ucapan"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) sectionObserver.observe(el);
  });

  /* ------------------------------------------------------------------------
     3. LIVE COUNTDOWN TO 4 DISEMBER 2026, 10.00 PAGI (MYT UTC+8)
     ------------------------------------------------------------------------ */
  const eventTarget = new Date("2026-12-04T10:00:00+08:00").getTime();
  const cdDays = document.getElementById("cdDays");
  const cdHours = document.getElementById("cdHours");
  const cdMins = document.getElementById("cdMins");
  const cdSecs = document.getElementById("cdSecs");

  function tickCountdown() {
    const diff = Math.max(0, eventTarget - Date.now());
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    cdDays.textContent = String(d).padStart(2, "0");
    cdHours.textContent = String(h).padStart(2, "0");
    cdMins.textContent = String(m).padStart(2, "0");
    cdSecs.textContent = String(s).padStart(2, "0");
  }
  tickCountdown();
  setInterval(tickCountdown, 1000);

  /* ------------------------------------------------------------------------
     4. SAVE TO CALENDAR (.ICS DOWNLOAD)
     ------------------------------------------------------------------------ */
  document.getElementById("downloadIcsBtn").addEventListener("click", () => {
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Srikandi Sejati//Majlis Persaraan Puan Haliza//MS",
      "BEGIN:VEVENT",
      "UID:srikandi-sejati-haliza-2026@sksubangjaya",
      "DTSTART:20261204T020000Z",
      "DTEND:20261204T093000Z",
      "SUMMARY:Majlis Selaut Kasih Selangit Kenangan — Persaraan Puan Haliza Binti Kamaruzaman",
      "LOCATION:SK Subang Jaya",
      "DESCRIPTION:Srikandi Sejati — Meraikan 37 Tahun Jasa & Bakti (1989-2026) Puan Haliza Binti Kamaruzaman, Pendidik Sejati. Sesi Pagi: 10.00 Pagi | Sesi Petang: 2.30 Petang. Tema Pakaian: Melayu Klasik.",
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");

    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Majlis_Persaraan_Puan_Haliza_2026.ics";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast("Acara telah dimuat turun ke kalendar anda.");
  });

  /* ------------------------------------------------------------------------
     5. BERI UCAPAN KEPADA PUAN HALIZA (GOOGLE SHEETS API + FALLBACK LOCAL)
     ------------------------------------------------------------------------ */
  const API_URL = ((window.SRIKANDI_CONFIG && window.SRIKANDI_CONFIG.WISHES_API_URL) || "").trim();
  const STORAGE_KEY = "warisan_emas_ucapan_puan_haliza_v2";
  const STORAGE_TOKENS_KEY = "srikandi_sejati_wish_tokens_v1";
  const DEFAULT_WISHES = [];

  const wishForm = document.getElementById("wishForm");
  const senderNameInput = document.getElementById("senderName");
  const wishMessageInput = document.getElementById("wishMessage");
  const charCountEl = document.getElementById("charCount");
  const formErrorEl = document.getElementById("formError");
  const submitWishBtn = document.getElementById("submitWishBtn");
  const submitWishLabel = document.getElementById("submitWishLabel");
  const wishesListEl = document.getElementById("wishesList");
  const wishCountBadge = document.getElementById("wishCountBadge");
  const refreshWishesBtn = document.getElementById("refreshWishesBtn");
  const adminBar = document.getElementById("adminBar");
  const adminLoginRow = document.getElementById("adminLoginRow");
  const adminActiveRow = document.getElementById("adminActiveRow");
  const adminPinInput = document.getElementById("adminPinInput");
  const adminLoginBtn = document.getElementById("adminLoginBtn");
  const adminLogoutBtn = document.getElementById("adminLogoutBtn");
  const roleChips = document.querySelectorAll("#roleChips .chip");

  let selectedRole = "Rakan Sejawat";
  let currentWishes = [];
  let adminPin = "";
  let isLoadingSheet = false;

  roleChips.forEach((btn) => {
    btn.addEventListener("click", () => {
      roleChips.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      selectedRole = btn.dataset.role;
    });
  });

  wishMessageInput.addEventListener("input", () => {
    charCountEl.textContent = `${wishMessageInput.value.length} / 350`;
  });

  function loadLocalWishes() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (Array.isArray(saved)) return saved;
    } catch (_) {}
    return DEFAULT_WISHES.slice();
  }

  function saveLocalWishes(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch (_) {}
  }

  function loadTokens() {
    try {
      const obj = JSON.parse(localStorage.getItem(STORAGE_TOKENS_KEY) || "{}");
      if (obj && typeof obj === "object") return obj;
    } catch (_) {}
    return {};
  }

  function saveToken(id, token) {
    try {
      const tokens = loadTokens();
      tokens[id] = token;
      localStorage.setItem(STORAGE_TOKENS_KEY, JSON.stringify(tokens));
    } catch (_) {}
  }

  function removeToken(id) {
    try {
      const tokens = loadTokens();
      delete tokens[id];
      localStorage.setItem(STORAGE_TOKENS_KEY, JSON.stringify(tokens));
    } catch (_) {}
  }

  function makeDeleteToken() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
      return window.crypto.randomUUID();
    }
    return "tk-" + Date.now() + "-" + Math.random().toString(36).slice(2, 12);
  }

  function formatNowMs() {
    try {
      return new Intl.DateTimeFormat("ms-MY", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }).format(new Date());
    } catch (_) {
      return "Baru sahaja";
    }
  }

  async function apiPost(payload) {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error("Ralat sambungan pelayan (" + res.status + ")");
    return res.json();
  }

  async function fetchSheetWishes(silent = false) {
    if (!API_URL) {
      currentWishes = loadLocalWishes();
      renderWishes();
      return;
    }
    isLoadingSheet = true;
    if (refreshWishesBtn) refreshWishesBtn.classList.add("spinning");
    if (!silent && currentWishes.length === 0) {
      wishesListEl.innerHTML = '<p class="wishes-empty">Memuatkan ucapan daripada Google Sheets...</p>';
    }
    try {
      const sep = API_URL.includes("?") ? "&" : "?";
      const res = await fetch(`${API_URL}${sep}action=list&t=${Date.now()}`);
      if (!res.ok) throw new Error("HTTP " + res.status);
      const data = await res.json();
      if (data && data.ok && Array.isArray(data.wishes)) {
        currentWishes = data.wishes;
        saveLocalWishes(currentWishes);
      }
    } catch (_) {
      currentWishes = loadLocalWishes();
      if (!silent) showToast("Tidak dapat memuatkan ucapan terkini buat sementara waktu.");
    } finally {
      isLoadingSheet = false;
      if (refreshWishesBtn) refreshWishesBtn.classList.remove("spinning");
      renderWishes();
    }
  }

  async function deleteWishById(id, btnEl) {
    if (!API_URL) {
      currentWishes = loadLocalWishes().filter((item) => item.id !== id);
      saveLocalWishes(currentWishes);
      removeToken(id);
      renderWishes();
      showToast("Ucapan telah dipadam.");
      return;
    }

    const tokens = loadTokens();
    const deleteToken = tokens[id] || "";
    if (btnEl) {
      btnEl.disabled = true;
      btnEl.textContent = "Memadam...";
    }
    try {
      const res = await apiPost({
        action: "delete",
        id,
        deleteToken,
        adminPin,
      });
      if (!res || !res.ok) {
        showToast((res && res.error) || "Gagal memadam ucapan.");
        if (btnEl) {
          btnEl.disabled = false;
          btnEl.classList.remove("confirming");
          btnEl.textContent = "Padam";
        }
        return;
      }
      removeToken(id);
      currentWishes = Array.isArray(res.wishes)
        ? res.wishes
        : currentWishes.filter((item) => item.id !== id);
      saveLocalWishes(currentWishes);
      renderWishes();
      showToast("Ucapan telah dipadam daripada Google Sheets.");
    } catch (_) {
      showToast("Ralat sambungan semasa memadam ucapan. Sila cuba lagi.");
      if (btnEl) {
        btnEl.disabled = false;
        btnEl.classList.remove("confirming");
        btnEl.textContent = "Padam";
      }
    }
  }

  function renderWishes() {
    const wishes = currentWishes;
    const tokens = loadTokens();
    wishCountBadge.textContent = `${wishes.length} Ucapan`;
    wishesListEl.innerHTML = "";

    if (wishes.length === 0) {
      const empty = document.createElement("p");
      empty.className = "wishes-empty";
      empty.textContent = isLoadingSheet
        ? "Memuatkan ucapan daripada Google Sheets..."
        : "Belum ada ucapan lagi. Jadilah yang pertama menitipkan ucapan buat Puan Haliza.";
      wishesListEl.appendChild(empty);
      return;
    }

    wishes.forEach((w) => {
      const card = document.createElement("article");
      card.className = "wish-item";

      const head = document.createElement("div");
      head.className = "wish-item-head";

      const author = document.createElement("span");
      author.className = "wish-author";
      author.textContent = w.name;

      const role = document.createElement("span");
      role.className = "wish-role-tag";
      role.textContent = w.role;

      head.appendChild(author);
      head.appendChild(role);

      const body = document.createElement("p");
      body.className = "wish-body";
      body.textContent = w.message;

      const meta = document.createElement("div");
      meta.className = "wish-meta";

      const tm = document.createElement("span");
      tm.textContent = w.time;
      meta.appendChild(tm);

      if (!String(w.id).startsWith("rasmi-")) {
        const actions = document.createElement("div");
        actions.className = "wish-actions";

        const wa = document.createElement("a");
        wa.className = "wish-wa-link";
        const shareTxt = encodeURIComponent(
          `Ucapan Persaraan buat Puan Haliza Binti Kamaruzaman:\n\n"${w.message}"\n— ${w.name} (${w.role})`
        );
        wa.href = `https://wa.me/?text=${shareTxt}`;
        wa.target = "_blank";
        wa.rel = "noopener noreferrer";
        wa.textContent = "Kongsi WhatsApp ↗";
        actions.appendChild(wa);

        // Paparkan butang Padam hanya untuk: mod localStorage, pemilik ucapan sendiri, atau Admin (?admin=1)
        const canDelete = !API_URL || Boolean(tokens[w.id]) || Boolean(adminPin);
        if (canDelete) {
          const delBtn = document.createElement("button");
          delBtn.type = "button";
          delBtn.className = "wish-del-btn";
          delBtn.textContent = "Padam";
          let confirmTimer = null;
          delBtn.addEventListener("click", () => {
            if (delBtn.classList.contains("confirming")) {
              clearTimeout(confirmTimer);
              deleteWishById(w.id, delBtn);
            } else {
              delBtn.classList.add("confirming");
              delBtn.textContent = "Sahkan?";
              confirmTimer = setTimeout(() => {
                delBtn.classList.remove("confirming");
                delBtn.textContent = "Padam";
              }, 4000);
            }
          });
          actions.appendChild(delBtn);
        }

        meta.appendChild(actions);
      }

      card.appendChild(head);
      card.appendChild(body);
      card.appendChild(meta);
      wishesListEl.appendChild(card);
    });
  }

  wishForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = senderNameInput.value.trim();
    const message = wishMessageInput.value.trim();

    if (!name || !message) {
      formErrorEl.textContent = "Sila lengkapkan nama anda dan ucapan buat Puan Haliza.";
      formErrorEl.hidden = false;
      return;
    }

    formErrorEl.hidden = true;
    const newId = "u-" + Date.now() + "-" + Math.floor(Math.random() * 1000);
    const deleteToken = makeDeleteToken();
    const newWish = {
      id: newId,
      name,
      role: selectedRole,
      message,
      time: formatNowMs(),
    };

    if (!API_URL) {
      currentWishes.unshift(newWish);
      saveLocalWishes(currentWishes);
      saveToken(newId, deleteToken);
      renderWishes();
      senderNameInput.value = "";
      wishMessageInput.value = "";
      charCountEl.textContent = "0 / 350";
      wishesListEl.scrollTo({ top: 0, behavior: "smooth" });
      spawnButterflyBurst(2);
      showToast("Terima kasih! Ucapan anda buat Puan Haliza telah direkodkan.");
      return;
    }

    submitWishBtn.disabled = true;
    submitWishLabel.textContent = "Menghantar...";
    try {
      const res = await apiPost({
        action: "add",
        ...newWish,
        deleteToken,
      });
      if (!res || !res.ok) {
        formErrorEl.textContent = (res && res.error) || "Ucapan gagal disimpan. Sila cuba sebentar lagi.";
        formErrorEl.hidden = false;
        return;
      }
      saveToken(newId, deleteToken);
      currentWishes = Array.isArray(res.wishes) ? res.wishes : [newWish, ...currentWishes];
      saveLocalWishes(currentWishes);
      renderWishes();

      senderNameInput.value = "";
      wishMessageInput.value = "";
      charCountEl.textContent = "0 / 350";
      wishesListEl.scrollTo({ top: 0, behavior: "smooth" });
      spawnButterflyBurst(2);
      showToast("Terima kasih! Ucapan anda buat Puan Haliza telah disimpan.");
    } catch (_) {
      formErrorEl.textContent = "Ralat sambungan ke Google Sheets. Sila cuba lagi.";
      formErrorEl.hidden = false;
    } finally {
      submitWishBtn.disabled = false;
      submitWishLabel.textContent = "Hantar Ucapan";
    }
  });

  // Aktifkan butang Segar Semula apabila API Google Sheets disambungkan
  if (API_URL && refreshWishesBtn) {
    refreshWishesBtn.classList.remove("is-hidden");
    refreshWishesBtn.addEventListener("click", () => fetchSheetWishes(false));
  }

  // Mod Admin Rahsia (?admin=1) untuk padam mana-mana ucapan terus dari telefon
  const isAdminUrl = new URLSearchParams(window.location.search).get("admin") === "1";
  if (isAdminUrl && adminBar) {
    adminBar.classList.remove("is-hidden");
    adminLoginBtn.addEventListener("click", async () => {
      const pin = adminPinInput.value.trim();
      if (!pin) return;
      if (!API_URL) {
        adminPin = pin;
        adminLoginRow.classList.add("is-hidden");
        adminActiveRow.classList.remove("is-hidden");
        renderWishes();
        showToast("Mod Admin tempatan diaktifkan.");
        return;
      }
      adminLoginBtn.disabled = true;
      adminLoginBtn.textContent = "Semak...";
      try {
        const res = await apiPost({ action: "verify_admin", adminPin: pin });
        if (res && res.ok) {
          adminPin = pin;
          adminPinInput.value = "";
          adminLoginRow.classList.add("is-hidden");
          adminActiveRow.classList.remove("is-hidden");
          renderWishes();
          showToast("Mod Admin diaktifkan — anda boleh padam mana-mana ucapan.");
        } else {
          showToast((res && res.error) || "PIN Admin tidak tepat.");
        }
      } catch (_) {
        showToast("Gagal menyemak PIN Admin.");
      } finally {
        adminLoginBtn.disabled = false;
        adminLoginBtn.textContent = "Aktifkan";
      }
    });
    adminLogoutBtn.addEventListener("click", () => {
      adminPin = "";
      adminActiveRow.classList.add("is-hidden");
      adminLoginRow.classList.remove("is-hidden");
      renderWishes();
      showToast("Keluar daripada Mod Admin.");
    });
  }

  // Muatkan ucapan awal (Google Sheets jika disambungkan, atau localStorage)
  currentWishes = loadLocalWishes();
  renderWishes();
  if (API_URL) {
    fetchSheetWishes(true);
  }

  /* ------------------------------------------------------------------------
     6. LIVE 60FPS COSMIC STARLIGHT & WARM AMBER BOKEH CANVAS
     ------------------------------------------------------------------------ */
  const starCanvas = document.getElementById("starCanvas");
  const sCtx = starCanvas.getContext("2d");
  let stars = [];
  let bokeh = [];

  function resizeStarCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    starCanvas.width = window.innerWidth * dpr;
    starCanvas.height = window.innerHeight * dpr;
    sCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const w = window.innerWidth;
    const h = window.innerHeight;
    stars = Array.from({ length: 130 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 0.6 + Math.random() * 1.25,
      gold: Math.random() < 0.68,
      speed: 0.7 + Math.random() * 1.8,
      phase: Math.random() * Math.PI * 2,
    }));
    bokeh = Array.from({ length: 10 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 8 + Math.random() * 14,
      vy: 6 + Math.random() * 10,
      phase: Math.random() * Math.PI * 2,
    }));
  }

  /* ------------------------------------------------------------------------
     7. LIVE 3D-WINGED FLAPPING METALLIC GOLD BUTTERFLIES CANVAS
     ------------------------------------------------------------------------ */
  const bfCanvas = document.getElementById("butterflyCanvas");
  const bCtx = bfCanvas.getContext("2d");
  const bfImg = new Image();
  bfImg.src = "assets/butterfly.png";
  let bfReady = false;
  bfImg.onload = () => (bfReady = true);

  let butterflies = [];

  function createButterfly(burst = false) {
    const w = bfCanvas.clientWidth || 440;
    const h = bfCanvas.clientHeight || 820;
    const fromLeft = Math.random() < 0.5;
    return {
      x: burst ? w * (0.25 + Math.random() * 0.5) : fromLeft ? -40 : w + 40,
      y: burst ? h * (0.55 + Math.random() * 0.25) : h * (0.18 + Math.random() * 0.72),
      vx: burst ? (Math.random() - 0.5) * 48 : (fromLeft ? 1 : -1) * (18 + Math.random() * 24),
      vy: burst ? -(36 + Math.random() * 34) : -(6 + Math.random() * 18),
      size: 38 + Math.random() * 26,
      flapHz: 3.1 + Math.random() * 1.4,
      phase: Math.random() * Math.PI * 2,
      swayAmp: 12 + Math.random() * 16,
      swayFreq: 0.7 + Math.random() * 0.6,
      opacity: 0.8 + Math.random() * 0.16,
      born: performance.now() / 1000,
    };
  }

  function spawnButterflyBurst(count) {
    for (let i = 0; i < count; i++) {
      butterflies.push(createButterfly(true));
    }
    if (butterflies.length > 7) butterflies.splice(0, butterflies.length - 7);
  }

  function resizeBfCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = bfCanvas.clientWidth || Math.min(window.innerWidth, 480);
    const h = bfCanvas.clientHeight || window.innerHeight;
    bfCanvas.width = w * dpr;
    bfCanvas.height = h * dpr;
    bCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  // Start with 3 calm wandering gold butterflies
  butterflies = [createButterfly(false), createButterfly(false), createButterfly(false)];
  butterflies[0].x = 310;
  butterflies[0].y = 220;
  butterflies[1].x = 90;
  butterflies[1].y = 540;

  resizeStarCanvas();
  resizeBfCanvas();
  window.addEventListener("resize", () => {
    resizeStarCanvas();
    resizeBfCanvas();
  });

  let lastTs = performance.now();
  function animate(now) {
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;
    const t = now / 1000;

    // Draw twinkling stars & amber bokeh
    const sw = window.innerWidth;
    const sh = window.innerHeight;
    sCtx.clearRect(0, 0, sw, sh);

    for (let i = 0; i < stars.length; i++) {
      const st = stars[i];
      const a = 0.14 + 0.38 * (0.5 + 0.5 * Math.sin(t * st.speed + st.phase));
      sCtx.fillStyle = st.gold ? `rgba(232, 198, 120, ${a.toFixed(3)})` : `rgba(255, 250, 240, ${(a * 0.7).toFixed(3)})`;
      sCtx.beginPath();
      sCtx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
      sCtx.fill();
    }

    for (let j = 0; j < bokeh.length; j++) {
      const bk = bokeh[j];
      bk.y -= bk.vy * dt;
      if (bk.y < -30) bk.y = sh + 30;
      const px = bk.x + Math.sin(t * 0.4 + bk.phase) * 18;
      const a = 0.045 + 0.04 * (0.5 + 0.5 * Math.sin(t * 0.9 + bk.phase));
      const gr = sCtx.createRadialGradient(px, bk.y, 0, px, bk.y, bk.r);
      gr.addColorStop(0, `rgba(220, 168, 66, ${a.toFixed(3)})`);
      gr.addColorStop(1, "rgba(220, 168, 66, 0)");
      sCtx.fillStyle = gr;
      sCtx.beginPath();
      sCtx.arc(px, bk.y, bk.r, 0, Math.PI * 2);
      sCtx.fill();
    }

    // Draw 3D-winged flapping gold butterflies
    const bw = bfCanvas.clientWidth || 440;
    const bh = bfCanvas.clientHeight || 820;
    bCtx.clearRect(0, 0, bw, bh);

    if (bfReady) {
      const iw = bfImg.width;
      const ih = bfImg.height;
      const half = iw / 2;

      for (let i = butterflies.length - 1; i >= 0; i--) {
        const b = butterflies[i];
        b.x += b.vx * dt + Math.cos(t * b.swayFreq + b.phase) * b.swayAmp * dt;
        b.y += b.vy * dt + Math.sin(t * b.flapHz * Math.PI * 2 + b.phase) * 14 * dt;

        // Respawn gently when leaving viewport
        if (b.x < -70 || b.x > bw + 70 || b.y < -70 || b.y > bh + 70) {
          if (butterflies.length > 3) {
            butterflies.splice(i, 1);
            continue;
          } else {
            butterflies[i] = createButterfly(false);
            continue;
          }
        }

        const flap = 0.22 + 0.78 * (0.5 + 0.5 * Math.sin(t * b.flapHz * Math.PI * 2 + b.phase));
        const age = Math.min(1, (t - b.born) / 0.9);
        const angle = Math.atan2(b.vy, b.vx) * 0.35 + (b.vx >= 0 ? 0.3 : -0.3);
        const sc = b.size / iw;
        const drawH = ih * sc;
        const leftW = half * sc * flap;
        const rightW = half * sc * (flap * 0.88 + 0.1);

        bCtx.save();
        bCtx.globalAlpha = b.opacity * age;
        bCtx.translate(b.x, b.y);
        bCtx.rotate(angle);
        // Left wing & right wing foreshortened independently for crisp 3D wing beat!
        bCtx.drawImage(bfImg, 0, 0, half, ih, -leftW, -drawH / 2, leftW, drawH);
        bCtx.drawImage(bfImg, half, 0, half, ih, 0, -drawH / 2, rightW, drawH);
        bCtx.restore();
      }
    }

    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);
})();
