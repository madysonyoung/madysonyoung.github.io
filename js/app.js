const state = {
  data: null,
  resumeFilter: "all",
  selectedMetricOrg: "",
  activeCampaign: 0,
  lenis: null,
  galleryST: null,
  activePlate: 0,
};

const gsap = window.gsap;
const ScrollTrigger = window.ScrollTrigger;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

/* ---------------- Toast ---------------- */
const toastEl = $("#toast");
let toastTimer;
function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add("is-show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("is-show"), 3000);
}

/* ---------------- Helpers ---------------- */
const isVideo = (src, type) => type === "video" || /\.(mp4|mov|webm|m4v)(\?|$)/i.test(src || "");

function mediaTag(src, type, alt = "", objectPosition = "", loading = "lazy") {
  const posStyle = objectPosition ? ` style="object-position:${objectPosition}"` : "";
  return isVideo(src, type)
    ? `<video src="${src}" muted loop playsinline autoplay${posStyle}></video>`
    : `<img src="${src}" alt="${alt}" loading="${loading}"${posStyle} />`;
}

function refreshIcons() {
  if (window.lucide) window.lucide.createIcons();
}

/* ---------------- Theme ---------------- */
const themeMeta = { closet: "#4a0b12", pearl: "#f6efe9", bluehour: "#14223b" };

function setTheme(name) {
  if (!themeMeta[name]) name = "closet";
  document.documentElement.setAttribute("data-theme", name);
  if (state.data) state.data.theme = name;
  $$(".theme-sq").forEach((b) => b.classList.toggle("is-active", b.dataset.setTheme === name));
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", themeMeta[name]);
}

/* =========================================================
   RENDERERS
   ========================================================= */
function renderCover() {
  const h = state.data.hero;
  const [first, ...rest] = state.data.intro.name.split(" ");
  $("#introScript").textContent = state.data.intro.script;
  $("#introName").innerHTML = `${first} <span class="leopard-fill">${rest.join(" ")}</span>`;

  $("#coverMedia").innerHTML = mediaTag(h.cover.src, h.cover.type, "Portfolio cover", "", "eager");
  $("#coverScript").textContent = h.script;
  $("#coverCaps").innerHTML = h.caps.map((c) => `<span class="${c === "+" ? "plus" : ""}">${c}</span>`).join("");
  $("#heroL1").textContent = h.headlineLine1;
  $("#heroL2").textContent = h.headlineLine2;
  $("#coverKicker").textContent = h.kicker;
}

const CLIP_SVG = `<svg class="clip clip--gem" viewBox="0 0 64 64" aria-hidden="true">
  <defs>
    <radialGradient id="pearlGemCore" cx="36%" cy="30%" r="70%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.98"/>
      <stop offset="38%" stop-color="#f2f8fc" stop-opacity="0.72"/>
      <stop offset="72%" stop-color="#f7edf4" stop-opacity="0.62"/>
      <stop offset="100%" stop-color="#cad6e2" stop-opacity="0.88"/>
    </radialGradient>
    <linearGradient id="pearlGemTable" x1="12%" y1="8%" x2="88%" y2="92%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.96"/>
      <stop offset="44%" stop-color="#ffffff" stop-opacity="0.46"/>
      <stop offset="76%" stop-color="#fdebf4" stop-opacity="0.58"/>
      <stop offset="100%" stop-color="#d5eef6" stop-opacity="0.86"/>
    </linearGradient>
    <linearGradient id="gemFacetDark" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#8c9fae" stop-opacity="0.42"/>
      <stop offset="100%" stop-color="#5d6e7d" stop-opacity="0.34"/>
    </linearGradient>
    <linearGradient id="gemFacetMid" x1="0%" y1="100%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#b5c6d6" stop-opacity="0.48"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0.85"/>
    </linearGradient>
  </defs>
  <!-- Crisp modern faceted octagonal crystal gem -->
  <polygon points="20,5 44,5 59,20 59,44 44,59 20,59 5,44 5,20" fill="url(#pearlGemCore)"/>
  <!-- High-contrast translucent crystal facets (alternating light pearl & cool refractive glass) -->
  <polygon points="20,5 44,5 39,17 25,17" fill="rgba(255,255,255,0.95)"/>
  <polygon points="44,5 59,20 47,25 39,17" fill="url(#gemFacetMid)"/>
  <polygon points="59,20 59,44 47,39 47,25" fill="url(#gemFacetDark)"/>
  <polygon points="59,44 44,59 39,47 47,39" fill="rgba(214,228,240,0.68)"/>
  <polygon points="44,59 20,59 25,47 39,47" fill="url(#gemFacetDark)"/>
  <polygon points="20,59 5,44 17,39 25,47" fill="rgba(244,220,234,0.62)"/>
  <polygon points="5,44 5,20 17,25 17,39" fill="url(#gemFacetMid)"/>
  <polygon points="5,20 20,5 25,17 17,25" fill="rgba(255,255,255,0.92)"/>
  <!-- Inner clear pearly table facet + diagonal internal refraction -->
  <polygon points="25,17 39,17 47,25 47,39 39,47 25,47 17,39 17,25" fill="url(#pearlGemTable)" stroke="rgba(128,144,160,0.45)" stroke-width="0.95"/>
  <polygon points="25,17 39,17 32,32 17,25" fill="rgba(255,255,255,0.58)"/>
  <polygon points="47,25 47,39 39,47 32,32" fill="rgba(148,176,196,0.22)"/>
  <!-- Crisp geometric facet ridges -->
  <g stroke="rgba(104,118,132,0.46)" stroke-width="0.85" fill="none">
    <line x1="20" y1="5" x2="25" y2="17"/>
    <line x1="44" y1="5" x2="39" y2="17"/>
    <line x1="59" y1="20" x2="47" y2="25"/>
    <line x1="59" y1="44" x2="47" y2="39"/>
    <line x1="44" y1="59" x2="39" y2="47"/>
    <line x1="20" y1="59" x2="25" y2="47"/>
    <line x1="5" y1="44" x2="17" y2="39"/>
    <line x1="5" y1="20" x2="17" y2="25"/>
  </g>
  <!-- Crisp pearly outer bezel + specular highlight rim -->
  <polygon points="20,5 44,5 59,20 59,44 44,59 20,59 5,44 5,20" fill="none" stroke="rgba(112,126,142,0.58)" stroke-width="1.2"/>
  <polyline points="6,20 20,6 44,6" fill="none" stroke="#ffffff" stroke-width="1.4" opacity="0.95"/>
  <!-- Specular crystal glint + 4-point sparkle -->
  <ellipse cx="26" cy="24" rx="5.2" ry="2.4" transform="rotate(-34 26 24)" fill="#ffffff" opacity="0.96"/>
  <path d="M18 11 L19.4 15.6 L24 17 L19.4 18.4 L18 23 L16.6 18.4 L12 17 L16.6 15.6 Z" fill="#ffffff" opacity="0.98"/>
  <circle cx="43" cy="43" r="1.9" fill="#ffffff" opacity="0.9"/>
</svg>`;

function clipPhoto(item, clipRot) {
  return `
    ${CLIP_SVG.replace('class="clip clip--gem"', `class="clip clip--gem" style="--clip-r:${clipRot}deg"`)}
    <div class="clip-media">
      ${mediaTag(item.src, item.type, item.label || "Madyson Young portrait")}
    </div>
    <figcaption class="portrait-mat-cap"><span>${item.label || "MADYSON YOUNG"}</span><small>${item.caption || ""}</small></figcaption>`;
}

function renderAbout() {
  const a = state.data.about;
  const st = $("#heroStatement");
  const sub = $("#heroSub");
  if (st) st.textContent = a.statement;
  if (sub) sub.textContent = a.subcopy;
  const focal = $("#heroFocal");
  if (focal && a.focal) {
    focal.innerHTML = clipPhoto(a.focal, 2);
  }
}

function renderEthos() {
  // The Taste section removed per user direction.
}

function feedTile(t) {
  if (t.type === "text") {
    return `<div class="tile tile--${t.style}"><div class="tile-text">${t.text}</div></div>`;
  }
  return `<div class="tile">${mediaTag(t.src, t.type, "")}</div>`;
}

function renderCampaigns() {
  // Mock campaigns section removed per user direction; plates open their own collab brief modal.
}

function accentHex(a) {
  return {
    cherry: "#b0182e",
    winter: "#165c6b",
    coral: "#d24c3b",
    turquoise: "#12909b",
    velvet: "#7a1216",
    tomato: "#d93a1e",
  }[a] || "#b0182e";
}

function renderDream() {
  const run = state.data.dreamBrands.map((b) => `<span class="dream-item">${b} <i>✦</i></span>`).join("");
  $("#dreamTrack").innerHTML = run + run;
}

function updateGalleryIndicator(idx) {
  const total = state.data.plates.length;
  const i = Math.max(0, Math.min(total - 1, idx));
  state.activePlate = i;
  $("#galleryCounter").textContent = `PLATE ${String(i + 1).padStart(2, "0")} · ${String(total).padStart(2, "0")}`;
  $("#galleryRailFill").style.width = `${((i + 1) / total) * 100}%`;
}

function renderWork() {
  const spread = $("#campaignBookSpread");
  const chapterNav = $("#bookChapterNav");
  const spreads = state.data.campaignSpreads;
  if (!spread || !spreads || spreads.length < 3) return;

  const imgHtml = (side) =>
    `<img src="${side.src}" alt="${side.alt}" style="object-position:${side.objectPosition || "center"};--img-scale:${side.scale || 1};transform-origin:${side.transformOrigin || "center"}" loading="eager" />`;

  const leftPageHtml = (c, idx) => `
    <a href="${c.page}" class="spread-page-link spread-page-link--left" data-spread-idx="${idx}" data-cursor="${c.cursor}" aria-label="Open ${c.brand} full mock campaign">
      <div class="folio-top"><strong>${c.num} / 03</strong><span>${c.category}</span></div>
      <div class="spread-photo-frame">${imgHtml(c.left)}</div>
      <div class="folio-foot"><span>${c.left.caption}</span><span>↗</span></div>
    </a>`;

  const rightPageHtml = (c, idx) => `
    <a href="${c.page}" class="spread-page-link spread-page-link--right" data-spread-idx="${idx}" data-cursor="${c.cursor}" aria-label="Open ${c.brand} full mock campaign">
      <div class="folio-top"><strong>${c.brand}</strong><span>${c.season}</span></div>
      <div class="spread-photo-frame">${imgHtml(c.right)}</div>
      <div class="spread-meta">
        <div class="spread-headline">${c.headline}</div>
        <div class="spread-cta-row"><span>${c.right.caption}</span><span>OPEN ↗</span></div>
      </div>
    </a>`;

  const [c1, c2, c3] = spreads;

  spread.innerHTML = `
    <div class="book-static-half book-static-half--left" id="bookBaseLeft">
      ${leftPageHtml(c1, 0)}
    </div>
    <div class="book-static-half book-static-half--right" id="bookBaseRight">
      ${rightPageHtml(c3, 2)}
    </div>
    <div class="book-flip-shadow" id="bookFlipShadow" aria-hidden="true"></div>
    <div class="book-leaf book-leaf--2" id="bookLeaf2">
      <div class="leaf-face leaf-face--front">
        ${rightPageHtml(c2, 1)}
        <div class="leaf-sheen" id="leaf2FrontSheen" aria-hidden="true"></div>
      </div>
      <div class="leaf-face leaf-face--back">
        ${leftPageHtml(c3, 2)}
        <div class="leaf-sheen" id="leaf2BackSheen" aria-hidden="true"></div>
      </div>
    </div>
    <div class="book-leaf book-leaf--1" id="bookLeaf1">
      <div class="leaf-face leaf-face--front">
        ${rightPageHtml(c1, 0)}
        <div class="leaf-sheen" id="leaf1FrontSheen" aria-hidden="true"></div>
      </div>
      <div class="leaf-face leaf-face--back">
        ${leftPageHtml(c2, 1)}
        <div class="leaf-sheen" id="leaf1BackSheen" aria-hidden="true"></div>
      </div>
    </div>`;

  // Sync hover state across both left and right pages of the same campaign spread
  $$(".spread-page-link", spread).forEach((link) => {
    const idx = link.dataset.spreadIdx;
    const toggle = (on) =>
      $$(`.spread-page-link[data-spread-idx="${idx}"]`, spread).forEach((el) => el.classList.toggle("is-spread-hover", on));
    link.addEventListener("mouseenter", () => toggle(true));
    link.addEventListener("mouseleave", () => toggle(false));
  });

  if (chapterNav) {
    chapterNav.innerHTML = spreads
      .map(
        (c, i) => `
      <button type="button" class="book-chapter-btn ${i === 0 ? "is-active" : ""}" data-book-chapter="${i}">
        <span>${c.num}</span> ${c.brand}
      </button>`
      )
      .join("");
  }
}

function renderEditorial() {
  const el = $("#editorialDiptych");
  const ed = state.data.editorial;
  if (!el || !ed) return;
  const items = [
    { key: "editorial.wall", cls: "editorial-plate--wall", data: ed.wall, hint: "Drop a campaign moodboard or casting wall" },
    { key: "editorial.magazine", cls: "editorial-plate--mag", data: ed.magazine, hint: "Drop a pitch deck or launch lookbook photo" },
  ].filter((x) => x.data);
  el.innerHTML = items
    .map(
      (item) => `
      <figure class="editorial-plate ${item.cls} reveal-up">
        <div class="editorial-frame" data-cursor="DIRECTION">
          ${mediaTag(item.data.src, item.data.type, item.data.caption)}
        </div>
        <figcaption class="editorial-cap">
          <span>${item.data.label}</span>
          <small>${item.data.caption}</small>
          ${item.data.ctaHref ? `<a href="${item.data.ctaHref}" class="editorial-cta" data-cursor="OPEN"><span>${item.data.ctaLabel}</span><i data-lucide="arrow-up-right" style="width:13px;height:13px;"></i></a>` : ""}
        </figcaption>
      </figure>`
    )
    .join("");
}

function renderScreening() {
  // Reels / short-form edits section removed per user direction.
}

function renderPractice() {
  const items = state.data.practice || [];
  const lcd = $("#digicamLcd");
  const controls = $("#digicamControls");
  if (!lcd || !items.length) return;

  const bgImg = $("#lcdBgImg");
  const counterEl = $("#lcdCounter");
  const kickerEl = $("#lcdKicker");
  const titleEl = $("#lcdTitle");
  const descEl = $("#lcdDesc");
  const shutterEl = $("#lcdShutter");

  let active = 0;

  controls.innerHTML = `
    <button type="button" class="cam-ctrl-arrow" id="camBarPrev" aria-label="Previous">◀</button>
    <div class="cam-ctrl-nums">
      ${items.map((p, i) => `<button type="button" class="cam-ctrl-num ${i === 0 ? "is-active" : ""}" data-cam-idx="${i}">${p.num}</button>`).join("")}
    </div>
    <button type="button" class="cam-ctrl-arrow" id="camBarNext" aria-label="Next">▶</button>`;

  const numBtns = $$("[data-cam-idx]", controls);

  const showSlide = (idx, animate = true) => {
    active = (idx + items.length) % items.length;
    const item = items[active];

    if (animate && shutterEl && !reduceMotion) {
      shutterEl.classList.remove("is-blink");
      void shutterEl.offsetWidth;
      shutterEl.classList.add("is-blink");
    }

    if (bgImg && item.preview) bgImg.src = item.preview;
    if (counterEl) counterEl.textContent = `▸ PLAY · ${String(active + 1).padStart(2, "0")} / ${String(items.length).padStart(2, "0")}`;
    if (kickerEl) kickerEl.textContent = item.previewLabel || "WHAT SETS ME APART";
    if (titleEl) titleEl.textContent = item.title;
    if (descEl) descEl.textContent = item.desc;

    numBtns.forEach((b, i) => b.classList.toggle("is-active", i === active));
  };

  showSlide(0, false);

  const step = (delta) => showSlide(active + delta, true);

  $("#camPrevBtn")?.addEventListener("click", () => step(-1));
  $("#camNextBtn")?.addEventListener("click", () => step(1));
  $("#camSetBtn")?.addEventListener("click", () => step(1));
  $("#camBarPrev")?.addEventListener("click", () => step(-1));
  $("#camBarNext")?.addEventListener("click", () => step(1));
  lcd.addEventListener("click", () => step(1));
  lcd.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight" || e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      step(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      step(-1);
    }
  });
  numBtns.forEach((b) => b.addEventListener("click", () => showSlide(Number(b.dataset.camIdx), true)));
}

function renderResume() {
  const chart = $("#impactChart");
  if (chart) {
    const standout = [
      { value: "+98%", label: "Page Growth", detail: "Community Youth Org", jobOrg: "Community Youth Organization" },
      { value: "+50%", label: "IG Lift · +2K", detail: "Five Sushi Brothers", jobOrg: "Five Sushi Brothers" },
      { value: "+25%", label: "Social & Web", detail: "Coast Property Mgmt", jobOrg: "Coast Property Management" },
      { value: "3.87", label: "BYU Marriott", detail: "BS Marketing · 2026", jobOrg: "View AI" },
    ];
    chart.innerHTML = standout
      .map((m) => {
        const active = state.selectedMetricOrg && state.selectedMetricOrg === m.jobOrg;
        return `
        <button class="res-stat-cell ${active ? "is-selected" : ""}" type="button" data-metric-org="${m.jobOrg}" data-cursor="VIEW">
          <span class="res-stat-num">${m.value}</span>
          <span class="res-stat-lbl">${m.label}</span>
          <span class="res-stat-sub">${m.detail}</span>
        </button>`;
      })
      .join("");

    $$("[data-metric-org]", chart).forEach((btn) =>
      btn.addEventListener("click", () => {
        const org = btn.dataset.metricOrg;
        state.selectedMetricOrg = state.selectedMetricOrg === org ? "" : org;
        renderResume();
        ScrollTrigger?.refresh();
      })
    );
  }

  const r = state.data.resume;
  const shortTag = {
    "View AI": "Brand design, on-camera promotional ad & New York B2B conference.",
    "Full Picture Productions": "Edikted × Tinder pop-up pitch deck, influencer outreach & daily trend decks.",
    "Coast Property Management": "Social and website refresh lifting engagement by 25% plus owner outreach.",
    "Five Sushi Brothers": "Instagram strategy overhaul driving +50% engagement and 2,000+ new followers.",
    "Crisp Catering": "Daily content engine boosting engagement by 23% alongside client event coordination.",
    "Community Youth Organization": "Founded and scaled an Instagram awareness channel with +98% engagement growth.",
  };

  const highlightBullet = (text) => {
    const keyTerms = [
      "B2B leads",
      "Canva and AI content generation tools",
      "promotional advertisement",
      "New York dental conference",
      "multiple B2B clients",
      "Edikted x Tinder pop-up campaign",
      "Adobe Illustrator, Canva, TikTok, and Instagram",
      "daily media trends",
      "25%",
      "local realtors and homeowners",
      "50%",
      "2,000+ followers",
      "brand awareness and sales growth",
      "23%",
      "98%",
    ];
    const pattern = new RegExp(`(${keyTerms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "g");
    return text.replace(pattern, "<strong>$1</strong>");
  };

  $("#resumeExperience").innerHTML = r.experience
    .map((job, idx) => {
      const spotlit = state.selectedMetricOrg && state.selectedMetricOrg === job.org;
      return `
      <article class="res-entry ${spotlit ? "is-spotlit is-open" : ""}" data-exp-idx="${idx}">
        <button class="res-entry-head" type="button" aria-expanded="${spotlit ? "true" : "false"}">
          <div class="res-entry-top">
            <span class="res-entry-date">${job.date} · ${job.loc}</span>
            <span class="res-entry-toggle">${spotlit ? "−" : "+"}</span>
          </div>
          <div class="res-entry-title">
            <h3>${job.org}</h3>
            <span class="res-entry-role">${job.role}</span>
          </div>
          <p class="res-entry-summary">${shortTag[job.org] || job.bullets[0]}</p>
        </button>
        <div class="res-entry-details">
          ${job.orgSub ? `<div class="res-entry-sub">${job.orgSub}</div>` : ""}
          <ul class="res-entry-bullets">${job.bullets.map((b) => `<li>${highlightBullet(b)}</li>`).join("")}</ul>
        </div>
      </article>`;
    })
    .join("");

  $$(".res-entry-head", $("#resumeExperience")).forEach((btn) =>
    btn.addEventListener("click", () => {
      const entry = btn.closest(".res-entry");
      const open = entry.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", String(open));
      btn.querySelector(".res-entry-toggle").textContent = open ? "−" : "+";
      ScrollTrigger?.refresh();
    })
  );

  const meta = $("#resumeMetaStrip");
  if (meta) {
    const coreTools = [
      "Canva",
      "Adobe Illustrator",
      "TikTok & Instagram",
      "AI Content Tools",
      "Pitch Decks",
      "Events & Outreach",
      "Interactive Web",
      "SQL · Tableau · Excel",
    ];
    meta.innerHTML = `
      <div class="res-side-sec">
        <div class="res-side-kicker">Education</div>
        <p class="res-side-text"><strong>BYU Marriott School of Business</strong><br />BS Marketing · Apr 2026 · 3.87 GPA · Dean's List</p>
        <p class="res-side-text"><strong>Europe Study Abroad</strong><br />Marketing strategy across 9 companies in Italy, England &amp; France</p>
      </div>
      <div class="res-side-sec">
        <div class="res-side-kicker">Toolkit</div>
        <div class="res-tool-list">${coreTools.map((s) => `<span class="res-tool-chip">${s}</span>`).join("")}</div>
      </div>`;
  }
}

function renderAll() {
  renderCover();
  renderAbout();
  renderEthos();
  renderCampaigns();
  renderDream();
  renderWork();
  renderEditorial();
  renderPractice();
  renderResume();
  refreshIcons();
}

function showStatic() {
  $$(".reveal-up").forEach((el) => {
    el.style.opacity = "1";
    el.style.transform = "none";
  });
  $$(".manifesto .w").forEach((el) => (el.style.opacity = "1"));
}

/* =========================================================
   MODAL
   ========================================================= */
const modal = $("#caseModal");
function openModal(p) {
  $("#modalBody").innerHTML = `
    <div class="modal-media">${mediaTag(p.src, p.type, p.title)}</div>
    <div class="plate-cat">${p.number} · ${p.category}</div>
    <h3 class="plate-title" style="margin-top:6px;">${p.title}</h3>
    <div class="plate-org">${p.org}</div>
    <p class="plate-summary">${p.summary}</p>
    <ul class="plate-bullets">${p.highlights.map((h) => `<li>${h}</li>`).join("")}</ul>
    <div class="tag-matrix">${p.tools.map((t) => `<span class="tag-sq">${t}</span>`).join("")}</div>
    ${p.campaignIndex != null ? `<button class="arch-btn arch-btn--fuchsia arch-btn--sm" type="button" id="modalJumpCamp">OPEN CAMPAIGN MOCKUP</button>` : ""}
    ${p.liveMicrosite ? `<a href="${p.liveMicrosite}" class="arch-btn arch-btn--fuchsia arch-btn--sm">${p.liveMicrositeLabel}</a>` : ""}`;
  $("#modalJumpCamp")?.addEventListener("click", () => {
    closeModal();
    openCampaignFromPlate(p.campaignIndex);
  });
  modal.classList.add("is-open");
  modal.setAttribute("aria-hidden", "false");
  state.lenis?.stop();
}
function closeModal() {
  modal.classList.remove("is-open");
  modal.setAttribute("aria-hidden", "true");
  state.lenis?.start();
}
$("#closeModalBtn").addEventListener("click", closeModal);
modal.addEventListener("click", (e) => e.target === modal && closeModal());

/* =========================================================
   HORIZONTAL GALLERY
   ========================================================= */
function setupHorizontalGallery() {
  if (state.galleryST) {
    state.galleryST.kill();
    state.galleryST = null;
  }
  const track = $("#galleryTrack");
  const viewport = $("#galleryViewport");
  if (!track || !viewport) return;
  if (gsap) gsap.set(track, { x: 0 });

  const desktop = window.innerWidth > 960 && gsap && ScrollTrigger && !reduceMotion;
  if (!desktop) {
    viewport.onscroll = () => {
      const max = Math.max(1, viewport.scrollWidth - viewport.clientWidth);
      updateGalleryIndicator(Math.round((viewport.scrollLeft / max) * (state.data.plates.length - 1)));
    };
    return;
  }
  viewport.onscroll = null;
  const dist = () => Math.max(0, track.scrollWidth - viewport.clientWidth);
  const tween = gsap.to(track, {
    x: () => -dist(),
    ease: "none",
    scrollTrigger: {
      trigger: "#gallerySticky",
      start: "top top+=66",
      end: () => `+=${Math.max(400, dist() * 1.05)}`,
      pin: true,
      scrub: 0.9,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        updateGalleryIndicator(Math.round(self.progress * (state.data.plates.length - 1)));
        $("#galleryRailFill").style.width = `${Math.max(12, self.progress * 100)}%`;
      },
    },
  });
  state.galleryST = tween.scrollTrigger;

  // Clothesline sway: cards swing with scroll speed
  const cards = $$(".plate-card", track);
  const swingers = cards.map((c) => gsap.quickTo(c, "rotation", { duration: 0.8, ease: "power3.out" }));
  let settle;
  state.swayST?.kill();
  state.swayST = ScrollTrigger.create({
    trigger: "#gallerySticky",
    start: "top bottom",
    end: "bottom top",
    onUpdate: (self) => {
      const v = gsap.utils.clamp(-7, 7, self.getVelocity() / -180);
      swingers.forEach((s, i) => s(v * (i % 2 ? 1 : 0.8)));
      clearTimeout(settle);
      settle = setTimeout(() => swingers.forEach((s) => s(0)), 140);
    },
  });
}

function stepGallery(delta) {
  const total = state.data.plates.length;
  const next = Math.max(0, Math.min(total - 1, state.activePlate + delta));
  if (state.galleryST) {
    const { start, end } = state.galleryST;
    const y = start + (next / Math.max(1, total - 1)) * (end - start);
    state.lenis ? state.lenis.scrollTo(y, { duration: 0.9 }) : window.scrollTo({ top: y, behavior: "smooth" });
  } else {
    const cards = $$(".plate-card");
    cards[next]?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    updateGalleryIndicator(next);
  }
}

/* =========================================================
   SCROLLABLE OPENING CURTAIN + SCROLL MOTION
   ========================================================= */
function initScroll() {
  if (!gsap) return showStatic();
  if (ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

  if (window.Lenis && !reduceMotion) {
    state.lenis = new window.Lenis({ duration: 1.05, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    state.lenis.on("scroll", () => ScrollTrigger && ScrollTrigger.update());
    gsap.ticker.add((time) => state.lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  if (!ScrollTrigger || reduceMotion) {
    document.body.classList.remove("at-ocean-intro");
    return showStatic();
  }

  // Scroll-scrubbed reversible Ocean Intro -> Main Cover reveal
  const intro = $("#intro");
  const stage = $(".opening-stage");
  if (intro && stage) {
    gsap.set(".cover-media img, .cover-media video", { scale: 1.12 });
    gsap.set(".cover-script", { opacity: 0, x: -34 });
    gsap.set(".cover-caps", { opacity: 0, x: 34 });
    gsap.set(".hero-title-l1, .hero-title-l2", { yPercent: 72, opacity: 0 });
    gsap.set(".cover-foot", { opacity: 0, y: 14 });

    const openingTl = gsap.timeline({
      scrollTrigger: {
        trigger: stage,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.35,
        onUpdate: (self) => {
          document.body.classList.toggle("at-ocean-intro", self.progress < 0.72);
          intro.style.pointerEvents = self.progress > 0.55 ? "none" : "auto";
        },
      },
    });

    openingTl
      .to(".intro-scroll-cue", { opacity: 0, y: 8, duration: 0.16, ease: "none" }, 0)
      .to(".intro-bg", { scale: 1.07, duration: 0.72, ease: "power1.out" }, 0)
      .to("#introScript", { y: -14, opacity: 0, duration: 0.34, ease: "power1.inOut" }, 0.04)
      .to("#introName", { scale: 1.03, opacity: 0, duration: 0.38, ease: "power1.inOut" }, 0.06)
      .to(intro, { opacity: 0, duration: 0.62, ease: "power2.inOut" }, 0.14)
      .to(".cover-media img, .cover-media video", { scale: 1, duration: 0.68, ease: "power2.out" }, 0.16)
      .to(".cover-script", { opacity: 1, x: 0, duration: 0.44, ease: "power2.out" }, 0.28)
      .to(".cover-caps", { opacity: 1, x: 0, duration: 0.44, ease: "power2.out" }, 0.28)
      .to(".hero-title-l1, .hero-title-l2", { yPercent: 0, opacity: 1, stagger: 0.08, duration: 0.46, ease: "power3.out" }, 0.32)
      .to(".cover-foot", { opacity: 1, y: 0, duration: 0.32, ease: "power2.out" }, 0.52)
      .to({}, { duration: 0.1 });
  }

  // Subtle parallax drift on cover photo as you scroll past into About Me
  gsap.to("#coverMedia", {
    yPercent: -6,
    ease: "none",
    scrollTrigger: { trigger: "#about", start: "top bottom", end: "top top", scrub: true },
  });

  // About: single portrait print rises in, script writes in
  gsap.from(".about .clip-photo", { y: 56, opacity: 0, rotation: -4.5, duration: 1.0, ease: "power3.out", scrollTrigger: { trigger: "#about", start: "top 75%", once: true } });
  gsap.from(".about-script", { clipPath: "inset(0 100% 0 0)", duration: 1.2, ease: "power2.inOut", scrollTrigger: { trigger: ".about-script", start: "top 85%", once: true } });
  gsap.from(".about .hero-left > *:not(.about-script)", { y: 24, opacity: 0, stagger: 0.08, duration: 0.7, ease: "power3.out", scrollTrigger: { trigger: ".about .hero-left", start: "top 80%", once: true } });

  // Mock Campaigns: Realistic alternating 2-boot step-up + 3D Scroll-Flipping Book
  const bookRoom = $("#work");
  const leaf1 = $("#bookLeaf1");
  const leaf2 = $("#bookLeaf2");
  const bootLeft = $("#bootLeft");
  const bootRight = $("#bootRight");
  const flipShadow = $("#bookFlipShadow");
  const chapterBtns = $$("[data-book-chapter]");

  if (bookRoom && leaf1 && leaf2) {
    const syncBookState = (flip1Prog, flip2Prog) => {
      const f1 = Math.max(0, Math.min(1, flip1Prog));
      const f2 = Math.max(0, Math.min(1, flip2Prog));

      // Physically accurate z-index stacking on spine pass (-90deg)
      const activeIdx = f2 >= 0.5 ? 2 : f1 >= 0.5 ? 1 : 0;
      if (activeIdx === 0) {
        leaf1.style.zIndex = "5";
        leaf2.style.zIndex = "3";
      } else if (activeIdx === 1) {
        leaf1.style.zIndex = "3";
        leaf2.style.zIndex = "5";
      } else {
        leaf1.style.zIndex = "2";
        leaf2.style.zIndex = "5";
      }

      // Only active spread accepts clicks so underneath pages never intercept clicks
      $$(".spread-page-link", bookRoom).forEach((link) => {
        link.style.pointerEvents = Number(link.dataset.spreadIdx) === activeIdx ? "auto" : "none";
      });

      // Dynamic realistic paper-turn sheen & cast spine shadow
      const s1 = Math.sin(f1 * Math.PI);
      const s2 = Math.sin(f2 * Math.PI);
      const l1f = $("#leaf1FrontSheen");
      const l1b = $("#leaf1BackSheen");
      const l2f = $("#leaf2FrontSheen");
      const l2b = $("#leaf2BackSheen");
      if (l1f) l1f.style.opacity = String((f1 < 0.5 ? s1 * 0.72 : 0).toFixed(3));
      if (l1b) l1b.style.opacity = String((f1 >= 0.5 ? s1 * 0.72 : 0).toFixed(3));
      if (l2f) l2f.style.opacity = String((f2 < 0.5 ? s2 * 0.72 : 0).toFixed(3));
      if (l2b) l2b.style.opacity = String((f2 >= 0.5 ? s2 * 0.72 : 0).toFixed(3));
      if (flipShadow) flipShadow.style.opacity = String((Math.max(s1, s2) * 0.85).toFixed(3));

      chapterBtns.forEach((b) => b.classList.toggle("is-active", Number(b.dataset.bookChapter) === activeIdx));
    };

    // Initial state: Spread 1 open & clickable
    syncBookState(0, 0);

    // 1. Realistic alternating two-boot step-up as you approach the book
    if (bootLeft && bootRight) {
      gsap.set(bootRight, { yPercent: 24, scale: 0.95, rotation: 2.6, opacity: 0.75 });
      gsap.set(bootLeft, { yPercent: 30, scale: 0.93, rotation: -3.2, opacity: 0.65 });

      const stepTl = gsap.timeline({
        scrollTrigger: {
          trigger: bookRoom,
          start: "top 72%",
          end: "top top+=100",
          scrub: 0.4,
        },
      });

      // Right boot lifts gently & steps forward first, then plants solidly
      stepTl
        .to(bootRight, { yPercent: 10, scale: 1.04, rotation: -1.4, opacity: 1, duration: 0.34, ease: "power1.out" }, 0)
        .to(bootRight, { yPercent: 0, scale: 1, rotation: 0, duration: 0.28, ease: "power2.inOut" }, 0.34)
        // Left boot lifts smoothly mid-stride & steps up right beside it, then plants
        .to(bootLeft, { yPercent: 13, scale: 1.04, rotation: 1.6, opacity: 1, duration: 0.36, ease: "power1.out" }, 0.32)
        .to(bootLeft, { yPercent: 0, scale: 1, rotation: 0, duration: 0.32, ease: "power2.inOut" }, 0.68);
    }

    // 2. Scroll-scrubbed 3D page flips while paused on the book (Spread 1 -> Spread 2 -> Spread 3)
    const flipState = { f1: 0, f2: 0 };
    const bookTl = gsap.timeline({
      scrollTrigger: {
        trigger: bookRoom,
        start: "top top+=66",
        end: "bottom bottom",
        scrub: 0.45,
        onUpdate: () => syncBookState(flipState.f1, flipState.f2),
      },
    });

    // Brief hold on Spread 1 (0.00 -> 0.14)
    bookTl
      .to({}, { duration: 0.14 }, 0)
      // Page Flip 1: UGG x Levi's -> rhode yacht club (0.14 -> 0.44)
      .to(leaf1, { rotationY: -180, duration: 0.3, ease: "power1.inOut" }, 0.14)
      .to(flipState, { f1: 1, duration: 0.3, ease: "power1.inOut" }, 0.14)
      // Subtle living weight shift in boots during Flip 1
      .to(bootRight, { y: -2, rotation: -0.45, duration: 0.15, ease: "sine.inOut" }, 0.2)
      .to(bootRight, { y: 0, rotation: 0, duration: 0.15, ease: "sine.inOut" }, 0.35)
      // Breath on Spread 2 (0.44 -> 0.58)
      .to({}, { duration: 0.14 }, 0.44)
      // Page Flip 2: rhode yacht club -> 12 Days of Bloom (0.58 -> 0.88)
      .to(leaf2, { rotationY: -180, duration: 0.3, ease: "power1.inOut" }, 0.58)
      .to(flipState, { f2: 1, duration: 0.3, ease: "power1.inOut" }, 0.58)
      // Subtle living weight shift in boots during Flip 2
      .to(bootLeft, { y: -2, rotation: 0.45, duration: 0.15, ease: "sine.inOut" }, 0.64)
      .to(bootLeft, { y: 0, rotation: 0, duration: 0.15, ease: "sine.inOut" }, 0.79)
      // Breath on Spread 3 before unsticking down to masthead & Resume (0.88 -> 1.00)
      .to({}, { duration: 0.12 }, 0.88);

    // Chapter buttons smoothly jump straight to each spread's resting scroll position
    const targetProgress = [0.06, 0.51, 0.94];
    chapterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.bookChapter);
        const st = bookTl.scrollTrigger;
        if (!st) return;
        const y = st.start + (st.end - st.start) * targetProgress[idx];
        state.lenis ? state.lenis.scrollTo(y, { duration: 0.95 }) : window.scrollTo({ top: y, behavior: "smooth" });
      });
    });
  }

  // Generic reveals
  $$(".reveal-up").forEach((el) =>
    gsap.to(el, { opacity: 1, y: 0, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 92%", once: true } })
  );

  setupHorizontalGallery();

  let t;
  window.addEventListener("resize", () => {
    clearTimeout(t);
    t = setTimeout(() => {
      setupHorizontalGallery();
      ScrollTrigger.refresh();
    }, 220);
  });
}

/* =========================================================
   CURSOR, DRAWER, PIXIE DUST
   ========================================================= */
function initCursor() {
  const box = $("#cursorBox");
  const txt = $("#cursorText");
  if (!box || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  let touched = false;
  let mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my;
  addEventListener("touchstart", () => { touched = true; box.classList.remove("is-on"); }, { passive: true });
  addEventListener("mousemove", (e) => {
    if (touched) return;
    mx = e.clientX;
    my = e.clientY;
    box.classList.add("is-on");
  });
  document.addEventListener("mouseover", (e) => {
    const t = e.target.closest("[data-cursor]");
    const plain = e.target.closest("a, button, .hook");
    if (t) {
      txt.textContent = t.dataset.cursor;
      box.classList.add("is-label");
      box.classList.remove("is-hover");
    } else {
      txt.textContent = "";
      box.classList.remove("is-label");
      box.classList.toggle("is-hover", Boolean(plain));
    }
  });
  (function loop() {
    cx += (mx - cx) * 0.22;
    cy += (my - cy) * 0.22;
    box.style.transform = `translate(${cx}px, ${cy}px) translate(-50%, -50%)`;
    requestAnimationFrame(loop);
  })();
}

function toggleDrawer(forceClose = false) {
  const open = forceClose ? false : !document.body.classList.contains("drawer-open");
  document.body.classList.toggle("drawer-open", open);
  $("#drawer").setAttribute("aria-hidden", String(!open));
  $("#burger").setAttribute("aria-expanded", String(open));
  open ? state.lenis?.stop() : state.lenis?.start();
}

const sparkleColors = ["rgba(255, 250, 238, 0.88)", "#fbf1a4", "rgba(255, 248, 214, 0.8)", "#fffaf0"];
const sparkleGlyphs = ["✦", "✧", "⋆", "✦"];

function initSparkles() {
  if (reduceMotion) return;
  $$(".sparkle-field").forEach((field) => {
    const count = Number(field.dataset.sparkles || 12);
    const edges = field.dataset.zone === "edges";
    let html = "";
    for (let i = 0; i < count; i++) {
      const x = edges ? (i % 2 === 0 ? 2 + Math.random() * 18 : 80 + Math.random() * 17) : Math.random() * 100;
      const y = Math.random() * 100;
      const s = 8 + Math.random() * 14;
      const d = 2.4 + Math.random() * 3.2;
      const delay = Math.random() * 4;
      html += `<span class="twinkle" style="left:${x}%;top:${y}%;--s:${s}px;--d:${d}s;--delay:${delay}s;--c:${sparkleColors[i % sparkleColors.length]}">${sparkleGlyphs[i % sparkleGlyphs.length]}</span>`;
    }
    field.innerHTML = html;
  });
}

function initBubbleTrail() {
  // Shimmery sun-reflection ocean water sparkles (switchable back to .irid-bubble anytime)
  if (reduceMotion || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  let last = 0;
  let live = 0;
  let lastX = -999;
  let lastY = -999;

  addEventListener("mousemove", (e) => {
    const now = performance.now();
    const dist = Math.hypot(e.clientX - lastX, e.clientY - lastY);
    if (now - last < 40 || dist < 9 || live > 28) return;
    last = now;
    lastX = e.clientX;
    lastY = e.clientY;

    const node = document.createElement("span");
    const isMajor = Math.random() < 0.42;
    const dur = isMajor ? 920 + Math.random() * 420 : 680 + Math.random() * 340;
    const sz = isMajor ? 16 + Math.random() * 16 : 8 + Math.random() * 10;

    node.className = isMajor ? "sun-glint sun-glint--star" : "sun-glint";
    node.style.left = `${e.clientX + (Math.random() * 20 - 10)}px`;
    node.style.top = `${e.clientY + (Math.random() * 20 - 10)}px`;
    node.style.setProperty("--sz", `${sz}px`);
    node.style.setProperty("--rot", `${Math.floor(Math.random() * 40 - 20)}deg`);
    node.style.setProperty("--dx", `${Math.random() * 22 - 11}px`);
    node.style.setProperty("--dy", `${Math.random() * 18 - 12}px`);
    node.style.setProperty("--dur", `${dur}ms`);
    document.body.appendChild(node);
    live++;
    setTimeout(() => {
      node.remove();
      live--;
    }, dur + 60);
  });
}

/* =========================================================
   BOOT
   ========================================================= */
async function boot() {
  try {
    const res = await fetch("data/portfolio.json?t=" + Date.now());
    state.data = await res.json();
  } catch (err) {
    console.error("Could not load data/portfolio.json", err);
    $("#intro").style.display = "none";
    return;
  }

  setTheme(state.data.theme || "closet");
  renderAll();
  initCursor();
  initSparkles();
  initBubbleTrail();

  $$("[data-set-theme]").forEach((b) =>
    b.addEventListener("click", () => {
      setTheme(b.dataset.setTheme);
      showToast(`Mood: ${b.dataset.setTheme}`);
    })
  );

  $$(".chroma-chip").forEach((c) =>
    c.addEventListener("click", () => {
      navigator.clipboard?.writeText(c.dataset.hex);
      showToast(`Copied ${c.dataset.hex}`);
    })
  );

  $("#galPrev")?.addEventListener("click", () => stepGallery(-1));
  $("#galNext")?.addEventListener("click", () => stepGallery(1));

  $$("#resumeFilters .tab-line").forEach((tab) =>
    tab.addEventListener("click", () => {
      $$("#resumeFilters .tab-line").forEach((x) => x.classList.remove("is-active"));
      tab.classList.add("is-active");
      state.resumeFilter = tab.dataset.filter;
      state.selectedMetricOrg = "";
      renderResume();
      ScrollTrigger?.refresh();
    })
  );

  $("#copyEmailBtn").addEventListener("click", () => {
    navigator.clipboard?.writeText(state.data.profile.email);
    showToast("Copied madsyyoung@gmail.com");
  });

  $("#burger").addEventListener("click", () => toggleDrawer());
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeModal();
      toggleDrawer(true);
    }
  });

  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute("href");
    const target = id && id !== "#" ? document.querySelector(id) : null;
    if (!target) return;
    e.preventDefault();
    toggleDrawer(true);
    const offset = id === "#top" || id === "#cover-anchor" ? 0 : -66;
    state.lenis ? state.lenis.scrollTo(target, { offset, duration: 1.15 }) : target.scrollIntoView({ behavior: "smooth" });
  });

  initScroll();

  const initialHash = window.location.hash;
  if (initialHash && initialHash !== "#top" && document.querySelector(initialHash)) {
    document.body.classList.remove("at-ocean-intro");
    showStatic();
    requestAnimationFrame(() => {
      const target = document.querySelector(initialHash);
      ScrollTrigger?.refresh();
      if (target) {
        const offset = initialHash === "#cover-anchor" ? 0 : -66;
        const y = target.getBoundingClientRect().top + window.scrollY + offset;
        window.scrollTo({ top: Math.max(0, y), behavior: "instant" });
        ScrollTrigger?.update();
      }
    });
  } else {
    window.scrollTo(0, 0);
    ScrollTrigger?.refresh();
  }
}

boot();
