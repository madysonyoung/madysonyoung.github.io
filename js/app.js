import { initCurator } from "./curator.js";

const state = {
  data: null,
  resumeFilter: "all",
  selectedMetricOrg: "",
  activeCampaign: 0,
  lenis: null,
  introTl: null,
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

function mediaTag(src, type, alt = "", objectPosition = "") {
  const posStyle = objectPosition ? ` style="object-position:${objectPosition}"` : "";
  return isVideo(src, type)
    ? `<video src="${src}" muted loop playsinline autoplay${posStyle}></video>`
    : `<img src="${src}" alt="${alt}" loading="lazy"${posStyle} />`;
}

function uploadSlot(path, hint = "Click or drop a photo or video") {
  return `
    <div class="upload-trigger" data-upload-target="${path}">
      <i data-lucide="image-plus" style="width:20px;height:20px;"></i>
      <span>REPLACE</span>
      <small>${hint}</small>
    </div>`;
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

  $("#coverMedia").innerHTML = `${mediaTag(h.cover.src, h.cover.type, "Portfolio cover")}${uploadSlot("hero.cover", "Drop your cover photo")}`;
  $("#coverScript").textContent = h.script;
  $("#coverCaps").innerHTML = h.caps.map((c) => `<span class="${c === "+" ? "plus" : ""}">${c}</span>`).join("");
  $("#heroL1").textContent = h.headlineLine1;
  $("#heroL2").textContent = h.headlineLine2;
  $("#coverKicker").textContent = h.kicker;
}

const CLIP_SVG = `<svg class="clip" viewBox="0 0 24 64" aria-hidden="true"><path d="M8 22V9a4 4 0 0 1 8 0v39a6 6 0 0 1-12 0V15" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>`;

function clipPhoto(item, path, hint, clipRot) {
  return `
    ${CLIP_SVG.replace('class="clip"', `class="clip" style="--clip-r:${clipRot}deg"`)}
    <div class="clip-media">
      ${mediaTag(item.src, item.type, item.label || "Madyson Young portrait")}
      ${uploadSlot(path, hint)}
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
    focal.innerHTML = clipPhoto(a.focal, "about.focal", "Swap your portrait", -6);
  }
}

function renderEthos() {
  // The Taste section removed per user direction.
}

function feedTile(t, ci, j) {
  const slot = uploadSlot(`campaigns.${ci}.feed.${j}`, "Drop a photo");
  if (t.type === "text") {
    return `<div class="tile tile--${t.style}"><div class="tile-text">${t.text}</div>${slot}</div>`;
  }
  return `<div class="tile">${mediaTag(t.src, t.type, "")}${slot}</div>`;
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
  const book = state.data.campaignBook;
  if (!spread || !book) return;

  const renderPage = (items, side) => `
    <div class="book-page book-page--${side}">
      ${items
        .map(
          (item) => `
        <div class="book-entry" data-campaign-group="${item.group}">
          <a href="${item.page}" class="book-cap" data-cursor="${item.cursor}" aria-label="Open ${item.alt} campaign">
            ${item.lines.map((l) => `<span>${l}</span>`).join("")}
          </a>
          <a href="${item.page}" class="book-photo-link" data-cursor="${item.cursor}" aria-label="Open ${item.alt} full campaign">
            <img src="${item.src}" alt="${item.alt}" style="object-position:${item.objectPosition || "center"};--img-scale:${item.scale || 1};transform-origin:${item.transformOrigin || "center"}" loading="lazy" />
            <span class="book-open-cue">OPEN ↗</span>
          </a>
        </div>`
        )
        .join("")}
    </div>`;

  spread.innerHTML = renderPage(book.left, "left") + renderPage(book.right, "right");

  const setGroupHover = (group, active) => {
    $$(`[data-campaign-group="${group}"]`, spread).forEach((el) => el.classList.toggle("is-group-hover", active));
    $$(`[data-group-trigger="${group}"]`).forEach((el) => el.classList.toggle("is-group-hover", active));
  };

  $$("[data-campaign-group]", spread).forEach((entry) => {
    const g = entry.dataset.campaignGroup;
    entry.addEventListener("mouseenter", () => setGroupHover(g, true));
    entry.addEventListener("mouseleave", () => setGroupHover(g, false));
  });

  $$("[data-group-trigger]").forEach((link) => {
    const g = link.dataset.groupTrigger;
    link.addEventListener("mouseenter", () => setGroupHover(g, true));
    link.addEventListener("mouseleave", () => setGroupHover(g, false));
  });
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
          ${uploadSlot(item.key, item.hint)}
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

function rerenderAfterUpload() {
  renderAll();
  showStatic();
  initSparkles();
  setupHorizontalGallery();
  ScrollTrigger?.refresh();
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
   INTRO + SCROLL MOTION
   ========================================================= */
function playIntro() {
  const intro = $("#intro");
  if (!gsap || reduceMotion) {
    intro.style.display = "none";
    return;
  }
  document.body.classList.add("is-locked");
  state.lenis?.stop();
  window.scrollTo(0, 0);
  intro.style.display = "grid";

  gsap.set(intro, { yPercent: 0 });
  gsap.set("#introScript", { opacity: 0, y: 14, rotate: -6 });
  gsap.set("#introName", { y: "105%" });
  gsap.set("#introBeam", { width: "0%" });
  gsap.set(".hero-title-l1, .hero-title-l2", { yPercent: 105 });
  gsap.set(".cover-script", { opacity: 0, x: -40 });
  gsap.set(".cover-caps", { opacity: 0, x: 40 });
  gsap.set(".cover-foot", { opacity: 0 });
  gsap.set(".cover-media img, .cover-media video", { scale: 1.12 });

  state.introTl?.kill();
  const tl = gsap.timeline({
    onComplete: () => {
      intro.style.display = "none";
      document.body.classList.remove("is-locked");
      state.lenis?.start();
      ScrollTrigger?.refresh();
    },
  });
  state.introTl = tl;

  tl.to("#introScript", { opacity: 1, y: 0, rotate: -4, duration: 0.6, ease: "power3.out" }, 0.05)
    .to("#introName", { y: "0%", duration: 0.75, ease: "power4.out" }, 0.2)
    .to("#introBeam", { width: "100%", duration: 0.75, ease: "power2.inOut" }, 0.3)
    .to(intro, { yPercent: -100, duration: 0.9, ease: "power4.inOut" }, "+=0.15")
    .to(".cover-media img, .cover-media video", { scale: 1, duration: 1.6, ease: "power3.out" }, "-=0.7")
    .to(".cover-script", { opacity: 1, x: 0, duration: 0.9, ease: "power3.out" }, "-=1.3")
    .to(".cover-caps", { opacity: 1, x: 0, duration: 0.9, ease: "power3.out" }, "<")
    .to(".hero-title-l1, .hero-title-l2", { yPercent: 0, duration: 0.9, stagger: 0.1, ease: "power4.out" }, "-=0.7")
    .to(".cover-foot", { opacity: 1, duration: 0.6 }, "-=0.4");
}

function initScroll() {
  if (!gsap) return showStatic();
  if (ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

  if (window.Lenis && !reduceMotion) {
    state.lenis = new window.Lenis({ duration: 1.05, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    state.lenis.on("scroll", () => ScrollTrigger && ScrollTrigger.update());
    gsap.ticker.add((time) => state.lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  if (!ScrollTrigger || reduceMotion) return showStatic();

  // Cover: satin drifts and the name parts as you scroll away
  gsap.to("#coverMedia", { yPercent: 18, ease: "none", scrollTrigger: { trigger: ".cover", start: "top top", end: "bottom top", scrub: true } });
  gsap.to(".cover-script", { yPercent: -60, ease: "none", scrollTrigger: { trigger: ".cover", start: "top top", end: "bottom top", scrub: true } });
  gsap.to("#heroL1", { xPercent: -6, ease: "none", scrollTrigger: { trigger: ".cover", start: "top top", end: "bottom top", scrub: 1 } });
  gsap.to("#heroL2", { xPercent: 6, ease: "none", scrollTrigger: { trigger: ".cover", start: "top top", end: "bottom top", scrub: 1 } });

  // About: single portrait print rises in, script writes in
  gsap.from(".about .clip-photo", { y: 56, opacity: 0, rotation: -4.5, duration: 1.0, ease: "power3.out", scrollTrigger: { trigger: "#about", start: "top 75%", once: true } });
  gsap.from(".about-script", { clipPath: "inset(0 100% 0 0)", duration: 1.2, ease: "power2.inOut", scrollTrigger: { trigger: ".about-script", start: "top 85%", once: true } });
  gsap.from(".about .hero-left > *:not(.about-script)", { y: 24, opacity: 0, stagger: 0.08, duration: 0.7, ease: "power3.out", scrollTrigger: { trigger: ".about .hero-left", start: "top 80%", once: true } });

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
    if (t && !document.body.classList.contains("curator-active")) {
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
    state.lenis ? state.lenis.scrollTo(target, { offset: id === "#top" ? 0 : -66, duration: 1.15 }) : target.scrollIntoView({ behavior: "smooth" });
  });

  $("#introSkip").addEventListener("click", () => state.introTl?.progress(1));
  $("#replayIntroBtn").addEventListener("click", () => playIntro());

  initCurator({ state, rerender: rerenderAfterUpload, showToast });
  initScroll();

  const initialHash = window.location.hash;
  if (initialHash && initialHash !== "#top" && document.querySelector(initialHash)) {
    $("#intro").style.display = "none";
    document.body.classList.remove("is-locked");
    showStatic();
    requestAnimationFrame(() => {
      const target = document.querySelector(initialHash);
      ScrollTrigger?.refresh();
      if (target) {
        const y = target.getBoundingClientRect().top + window.scrollY - 66;
        window.scrollTo({ top: Math.max(0, y), behavior: "instant" });
      }
    });
  } else {
    playIntro();
  }
}

boot();
