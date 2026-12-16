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

function mediaTag(src, type, alt = "") {
  return isVideo(src, type)
    ? `<video src="${src}" muted loop playsinline autoplay></video>`
    : `<img src="${src}" alt="${alt}" loading="lazy" />`;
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
      ${mediaTag(item.src, item.type, item.caption)}
      ${uploadSlot(path, hint)}
    </div>
    <figcaption class="plate-placard"><span>${item.label}</span><small>${item.caption}</small></figcaption>`;
}

function renderAbout() {
  const a = state.data.about;
  $("#heroStatement").textContent = a.statement;
  $("#heroSub").textContent = a.subcopy;
  $("#heroFocal").innerHTML = clipPhoto(a.focal, "about.focal", "Upload a portrait of you", -8);
  $("#heroSwatch").innerHTML = clipPhoto(a.swatch, "about.swatch", "Upload an aesthetic photo", 10);
  if (a.third) $("#heroThird").innerHTML = clipPhoto(a.third, "about.third", "Upload an aesthetic photo", -4);
}

function renderEthos() {
  const e = state.data.ethos;
  const hot = new Set(["taste", "favorite", "creators", "brand"]);
  const teal = new Set(["attention", "design", "positioning", "back"]);
  $("#manifesto").innerHTML = e.statement
    .split(/\s+/)
    .map((w) => {
      const k = w.toLowerCase().replace(/[^a-z]/g, "");
      return `<span class="w${hot.has(k) ? " is-hot" : teal.has(k) ? " is-teal" : ""}">${w}</span>`;
    })
    .join(" ");

  const rots = [-3, 2, -1.5, 2.5, -2, 1.5];
  $("#materialsGrid").innerHTML = e.materials
    .map(
      (m, i) => `
      <figure class="mat-plate" style="--r:${rots[i % rots.length]}deg">
        ${CLIP_SVG.replace('class="clip"', `class="clip" style="--clip-r:${i % 2 ? 8 : -6}deg"`)}
        <div class="mat-plate-media" data-cursor="MATERIAL">
          ${mediaTag(m.src, m.type, m.name)}
          ${uploadSlot(`ethos.materials.${i}`, "Swap in a Pinterest save")}
        </div>
        <figcaption class="mat-plate-foot"><span>${m.code}</span><strong>${m.name}</strong></figcaption>
      </figure>`
    )
    .join("");
}

function feedTile(t, ci, j) {
  const slot = uploadSlot(`campaigns.${ci}.feed.${j}`, "Drop a photo");
  if (t.type === "text") {
    return `<div class="tile tile--${t.style}"><div class="tile-text">${t.text}</div>${slot}</div>`;
  }
  return `<div class="tile">${mediaTag(t.src, t.type, "")}${slot}</div>`;
}

function renderCampaigns(animate = false) {
  const list = state.data.campaigns;
  const ci = Math.min(state.activeCampaign, list.length - 1);
  const c = list[ci];

  $("#campTabs").innerHTML = list
    .map(
      (x, i) => `<button class="camp-tab ${i === ci ? "is-active" : ""}" data-camp="${i}" role="tab" type="button" style="--camp:${accentHex(x.accent)}">
        <small>0${i + 1}</small>${x.brand}</button>`
    )
    .join("");

  const photo = c.feed.filter((f) => f.type !== "text").map((f) => f.src);
  const panel = $("#campPanel");
  panel.dataset.accent = c.accent;
  panel.innerHTML = `
    <div class="camp-head">
      <div>
        <div class="camp-spec">SPEC CAMPAIGN 0${ci + 1} · NOT AFFILIATED WITH ${c.brand.toUpperCase()}</div>
        <h3 class="camp-brand${c.brand.length > 10 ? " camp-brand--long" : ""}">${c.brand}</h3>
        <div class="camp-name">${c.campaignName}</div>
        <p class="camp-tagline">${c.tagline}</p>
      </div>
      <div class="big-idea">
        <div class="big-idea-k">THE BIG IDEA</div>
        <p>${c.bigIdea}</p>
      </div>
    </div>

    <div class="camp-body">
      <div class="strat">
        <div class="strat-row"><div class="strat-k">THE BRIEF</div><div class="strat-v">${c.brief}</div></div>
        <div class="strat-row"><div class="strat-k">AUDIENCE</div><div class="strat-v">${c.audience}</div></div>
        <div class="strat-row"><div class="strat-k">CREATOR MIX</div><div class="strat-v"><div class="chip-row">${c.creators.map((x) => `<span class="sq-chip">${x}</span>`).join("")}</div></div></div>
        <div class="strat-row"><div class="strat-k">LAUNCH MOMENT</div><div class="strat-v">${c.launch}</div></div>
        <div class="strat-row"><div class="strat-k">HOW I'D MEASURE IT</div><div class="strat-v"><ol class="kpi-list">${c.kpis.map((k) => `<li>${k}</li>`).join("")}</ol></div></div>
      </div>

      <div class="ig-wrap">
      <span class="v-cap">[ SOCIAL MEDIA FEED ${c.handle.toUpperCase()} ] · SPEC · LAUNCH WEEK</span>
      <div class="ig">
        <div class="ig-head">
          <div class="ig-avatar">${c.brand.charAt(0)}</div>
          <div>
            <div class="ig-handle">${c.handle}</div>
            <div class="ig-sub">LAUNCH WEEK FEED · CONCEPT</div>
          </div>
          <span class="ig-tag">SPEC</span>
        </div>
        <div class="ig-grid">${c.feed.map((t, j) => feedTile(t, ci, j)).join("")}</div>
      </div>
      </div>
    </div>

    <div class="tt-head"><strong>TikTok &amp; Reels concepts</strong><span>3 IDEAS · HOOK FIRST</span></div>
    <div class="tt-grid">
      ${c.tiktoks
        .map(
          (t, i) => `
        <article class="tt-card">
          <div class="tt-screen" data-cursor="CONCEPT">
            <img src="${photo[i % Math.max(1, photo.length)] || ""}" alt="" loading="lazy" />
            <span class="tt-num">0${i + 1}</span>
            <div class="tt-hook"><span>${t.hook}</span></div>
            <span class="tt-format">${t.format}</span>
          </div>
          <p class="tt-shot"><b>SHOT IDEA</b>${t.shot}</p>
        </article>`
        )
        .join("")}
    </div>
    <p class="camp-disclaimer">Spec work created for my portfolio. Not affiliated with, sponsored, or endorsed by ${c.brand}. Product imagery is illustrative.</p>`;

  $$("[data-camp]").forEach((b) =>
    b.addEventListener("click", () => {
      if (Number(b.dataset.camp) === state.activeCampaign) return;
      state.activeCampaign = Number(b.dataset.camp);
      renderCampaigns(true);
      refreshIcons();
      ScrollTrigger?.refresh();
    })
  );

  if (animate && gsap && !reduceMotion) {
    gsap.from("#campPanel .camp-head > *", { opacity: 0, y: 24, duration: 0.6, stagger: 0.08, ease: "power3.out" });
    gsap.from("#campPanel .tile", { opacity: 0, scale: 0.88, duration: 0.5, stagger: 0.04, ease: "back.out(1.6)", delay: 0.1 });
    gsap.from("#campPanel .strat-row, #campPanel .tt-card", { opacity: 0, y: 18, duration: 0.5, stagger: 0.05, ease: "power3.out", delay: 0.15 });
  }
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

function openCampaignFromPlate(idx) {
  const list = state.data?.campaigns || [];
  if (!list.length) return;
  const ci = Math.max(0, Math.min(list.length - 1, Number(idx) || 0));
  state.activeCampaign = ci;
  renderCampaigns(true);
  refreshIcons();
  ScrollTrigger?.refresh();
  const target = $("#campaigns");
  if (target) {
    state.lenis
      ? state.lenis.scrollTo(target, { offset: -66, duration: 1.0 })
      : target.scrollIntoView({ behavior: "smooth" });
  }
  showToast(`Campaign mockup: ${list[ci].brand} — ${list[ci].campaignName}`);
}

function renderWork() {
  const track = $("#galleryTrack");
  track.innerHTML = state.data.plates
    .map(
      (p, i) => `
      <article class="plate-card" data-accent="${p.accent}" data-caption="${p.caption || ""}" style="rotate:${i % 2 ? 1.4 : -1.2}deg">
        <div class="plate-media is-clickable" data-cursor="VIEW MOCKUP" data-jump-camp="${p.campaignIndex ?? i}">
          ${mediaTag(p.src, p.type, p.title)}
          ${uploadSlot(`plates.${i}`, "Drop a visual, slide, or video")}
          <span class="plate-num-tag">${p.number}</span>
          <span class="plate-click-cue">OPEN MOCKUP ↗</span>
        </div>
        <div class="plate-info">
          <div>
            <div class="plate-cat">${p.category}</div>
            <div class="plate-org">${p.org}</div>
            <h3 class="plate-title">${p.title}</h3>
            <p class="plate-summary">${p.summary}</p>
            <ul class="plate-bullets">${p.highlights.map((h) => `<li>${h}</li>`).join("")}</ul>
          </div>
          <div>
            <div class="tag-matrix">${p.tools.map((t) => `<span class="tag-sq">${t}</span>`).join("")}</div>
            <div class="plate-actions">
              <button class="arch-btn arch-btn--fuchsia arch-btn--sm" type="button" data-jump-camp="${p.campaignIndex ?? i}" data-cursor="OPEN">
                <span>OPEN CAMPAIGN MOCKUP</span>
                <i data-lucide="arrow-up-right" style="width:13px;height:13px;"></i>
              </button>
              <button class="arch-btn arch-btn--sm" type="button" data-open-plate="${p.id}">CASE BRIEF</button>
            </div>
          </div>
        </div>
      </article>`
    )
    .join("");

  $$("[data-jump-camp]", track).forEach((el) =>
    el.addEventListener("click", (e) => {
      if (document.body.classList.contains("curator-active") && el.classList.contains("plate-media")) return;
      e.preventDefault();
      openCampaignFromPlate(el.dataset.jumpCamp);
    })
  );

  $$("[data-open-plate]", track).forEach((btn) =>
    btn.addEventListener("click", () => {
      const p = state.data.plates.find((x) => x.id === btn.dataset.openPlate);
      if (p) openModal(p);
    })
  );
  updateGalleryIndicator(0);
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
  const grid = $("#screeningGrid");
  grid.innerHTML = state.data.reels
    .map((r, i) => {
      const vid = isVideo(r.src, r.type);
      return `
      <article class="reel-frame reveal-up" data-accent="${r.accent}">
        <div class="reel-head"><span class="reel-idx">${r.index}</span><span class="reel-tag">${r.tag}</span></div>
        <div class="reel-stage" data-cursor="${vid ? "PLAY" : "SCREEN"}">
          ${vid ? `<video src="${r.src}" playsinline loop muted data-reel="${r.id}"></video>` : `<img src="${r.src}" alt="${r.title}" loading="lazy" />`}
          ${uploadSlot(`reels.${i}`, "Upload .MP4, .MOV, or a cover")}
          <button class="reel-play" type="button" data-play="${r.id}">
            <i data-lucide="play" style="width:12px;height:12px;"></i><span>${vid ? "PLAY FILM" : "ADD VIDEO"}</span>
          </button>
        </div>
        <div class="reel-foot">
          <h3 class="reel-title">${r.title}</h3>
          <p class="reel-sub">${r.subtitle}</p>
          <div class="reel-tools">${r.tools}</div>
        </div>
      </article>`;
    })
    .join("");

  $$("[data-play]", grid).forEach((btn) =>
    btn.addEventListener("click", () => {
      const v = grid.querySelector(`[data-reel="${btn.dataset.play}"]`);
      if (!v) return showToast("Turn on CURATOR (bottom right) to upload a video here.");
      if (v.paused) {
        v.muted = false;
        v.play();
        btn.querySelector("span").textContent = "PAUSE";
      } else {
        v.pause();
        btn.querySelector("span").textContent = "PLAY FILM";
      }
    })
  );
}

function renderPractice() {
  $("#practiceList").innerHTML = state.data.practice
    .map(
      (p) => `
      <div class="bring-card reveal-up" data-accent="${p.accent}">
        <div class="bring-top">
          <span class="bring-num">${p.num}</span>
          <h3 class="bring-title">${p.title}</h3>
        </div>
        <p class="bring-desc">${p.desc}</p>
      </div>`
    )
    .join("");
}

function renderResume() {
  const chart = $("#impactChart");
  if (chart) {
    chart.innerHTML = state.data.metrics
      .map((m) => {
        const active = state.selectedMetricOrg && state.selectedMetricOrg === m.jobOrg;
        return `
        <button class="impact-card ${active ? "is-selected" : ""}" type="button" data-metric-org="${m.jobOrg || ""}" data-cursor="EXPLORE">
          <div class="impact-val">${m.value}</div>
          <div class="impact-lbl">${m.label}</div>
          <div class="impact-track"><span class="impact-bar-fill" style="--pct:${m.pct || 75}%"></span></div>
          <div class="impact-det">${m.detail}</div>
        </button>`;
      })
      .join("");

    $$("[data-metric-org]", chart).forEach((btn) =>
      btn.addEventListener("click", () => {
        const org = btn.dataset.metricOrg;
        state.selectedMetricOrg = state.selectedMetricOrg === org ? "" : org;
        if (state.selectedMetricOrg) {
          state.resumeFilter = "all";
          $$("#resumeFilters .tab-line").forEach((x) => x.classList.toggle("is-active", x.dataset.filter === "all"));
        }
        renderResume();
        ScrollTrigger?.refresh();
      })
    );
  }

  const r = state.data.resume;
  $("#resumeExperience").innerHTML = r.experience
    .map((job, idx) => {
      const hidden = state.resumeFilter !== "all" && !job.tags.includes(state.resumeFilter) ? "is-hidden" : "";
      const spotlit = state.selectedMetricOrg && state.selectedMetricOrg === job.org;
      const openByDefault = spotlit;
      return `
      <article class="exp-card ${hidden} ${spotlit ? "is-spotlit is-open" : ""}" data-exp-idx="${idx}">
        <button class="exp-trigger" type="button" aria-expanded="${openByDefault ? "true" : "false"}">
          <div class="exp-meta-row">
            <span class="exp-date">${job.date} · ${job.loc}</span>
            <span class="exp-toggle">${openByDefault ? "−" : "+"}</span>
          </div>
          <div class="exp-org">${job.org} ${job.orgSub ? `<small>(${job.orgSub})</small>` : ""}</div>
          <div class="exp-role">${job.role}</div>
          <p class="exp-preview">${job.bullets[0]}</p>
        </button>
        <div class="exp-details">
          <ul class="exp-bullets">${job.bullets.map((b) => `<li>${b}</li>`).join("")}</ul>
        </div>
      </article>`;
    })
    .join("");

  $$(".exp-trigger", $("#resumeExperience")).forEach((btn) =>
    btn.addEventListener("click", () => {
      const card = btn.closest(".exp-card");
      const open = card.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", String(open));
      btn.querySelector(".exp-toggle").textContent = open ? "−" : "+";
      ScrollTrigger?.refresh();
    })
  );

  const meta = $("#resumeMetaStrip");
  if (meta) {
    const eduHtml = r.education
      .map(
        (ed) => `
        <div class="meta-edu-item">
          <strong>${ed.org}</strong>
          <div class="meta-edu-role">${ed.role} · <span>${ed.date}</span></div>
          <ul class="exp-bullets">${ed.bullets.map((b) => `<li>${b}</li>`).join("")}</ul>
        </div>`
      )
      .join("");
    meta.innerHTML = `
      <div class="meta-box">
        <div class="meta-kicker">EDUCATION</div>
        ${eduHtml}
      </div>
      <div class="meta-box">
        <div class="meta-kicker">CREATIVE &amp; AI TOOLKIT</div>
        <div class="meta-pills">${r.skills.creative.split(",").map((s) => `<span class="meta-pill">${s.trim()}</span>`).join("")}</div>
      </div>
      <div class="meta-box">
        <div class="meta-kicker">ANALYTICS &amp; INTERESTS</div>
        <p class="meta-txt"><b>Technical:</b> ${r.skills.analytics}</p>
        <p class="meta-txt"><b>Interests:</b> ${r.skills.interests}</p>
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
  renderScreening();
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

  // About: diptych slides up, script writes in
  gsap.from(".about .clip-photo", { y: 90, opacity: 0, rotation: (i) => [-10, 12, -8][i] || 0, duration: 1.1, stagger: 0.15, ease: "power3.out", scrollTrigger: { trigger: "#about", start: "top 75%", once: true } });
  gsap.from(".about-script", { clipPath: "inset(0 100% 0 0)", duration: 1.2, ease: "power2.inOut", scrollTrigger: { trigger: ".about-script", start: "top 85%", once: true } });
  gsap.from(".about .hero-left > *:not(.about-script)", { y: 24, opacity: 0, stagger: 0.08, duration: 0.7, ease: "power3.out", scrollTrigger: { trigger: ".about .hero-left", start: "top 80%", once: true } });

  // Taste: words light up, plates unmask
  gsap.to(".manifesto .w", { opacity: 1, stagger: 0.08, ease: "none", scrollTrigger: { trigger: "#manifesto", start: "top 90%", end: "top 35%", scrub: true } });
  $$(".mat-plate").forEach((el, i) =>
    gsap.from(el, { y: 50, opacity: 0, rotation: (i % 2 ? 10 : -10), duration: 0.9, delay: (i % 3) * 0.1, ease: "back.out(1.4)", scrollTrigger: { trigger: el, start: "top 92%", once: true } })
  );

  // Campaigns: brand + feed tiles pop in like a fresh grid
  gsap.from("#campPanel .camp-head > *", { opacity: 0, y: 30, stagger: 0.1, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: "#campPanel", start: "top 80%", once: true } });
  gsap.from("#campPanel .tile", { opacity: 0, scale: 0.85, stagger: 0.05, duration: 0.6, ease: "back.out(1.6)", scrollTrigger: { trigger: "#campPanel .ig", start: "top 80%", once: true } });
  gsap.from("#campPanel .tt-card", { opacity: 0, y: 40, stagger: 0.12, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: "#campPanel .tt-grid", start: "top 85%", once: true } });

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
  if (reduceMotion || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  let last = 0;
  let live = 0;
  let lastX = -999;
  let lastY = -999;
  const glintTones = ["#ffffff", "#fbf1a4", "#d9f6fb", "#fde8f0"];

  addEventListener("mousemove", (e) => {
    const now = performance.now();
    const dist = Math.hypot(e.clientX - lastX, e.clientY - lastY);
    if (now - last < 44 || dist < 10 || live > 26) return;
    last = now;
    lastX = e.clientX;
    lastY = e.clientY;

    const isGlint = Math.random() < 0.38;
    const node = document.createElement("span");
    const dur = isGlint ? 880 + Math.random() * 340 : 1150 + Math.random() * 520;

    if (isGlint) {
      node.className = "irid-glint";
      node.textContent = ["✦", "✧", "⋆"][Math.floor(Math.random() * 3)];
      node.style.setProperty("--sz", `${8 + Math.random() * 7}px`);
      node.style.setProperty("--c", glintTones[Math.floor(Math.random() * glintTones.length)]);
      node.style.setProperty("--dx", `${Math.random() * 30 - 15}px`);
      node.style.setProperty("--dy", `${-(14 + Math.random() * 28)}px`);
    } else {
      node.className = "irid-bubble";
      node.style.setProperty("--sz", `${10 + Math.random() * 14}px`);
      node.style.setProperty("--ang", `${Math.floor(Math.random() * 360)}deg`);
      node.style.setProperty("--dx", `${Math.random() * 38 - 19}px`);
      node.style.setProperty("--dy", `${-(24 + Math.random() * 40)}px`);
    }

    node.style.left = `${e.clientX + (Math.random() * 16 - 8)}px`;
    node.style.top = `${e.clientY + (Math.random() * 16 - 8)}px`;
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

  $("#galPrev").addEventListener("click", () => stepGallery(-1));
  $("#galNext").addEventListener("click", () => stepGallery(1));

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
  playIntro();
}

boot();
