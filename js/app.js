import { initCurator } from "./curator.js";

const state = {
  data: null,
  resumeFilter: "all",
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

/* ---------------- Media Helpers ---------------- */
const isVideo = (src, type) => type === "video" || /\.(mp4|mov|webm|m4v)(\?|$)/i.test(src || "");

function mediaTag(src, type, alt = "") {
  return isVideo(src, type)
    ? `<video src="${src}" muted loop playsinline autoplay></video>`
    : `<img src="${src}" alt="${alt}" loading="lazy" />`;
}

function uploadSlot(path, hint = "Click or drop photo / video") {
  return `
    <div class="upload-trigger" data-upload-target="${path}">
      <i data-lucide="image-plus" style="width:20px;height:20px;"></i>
      <span>REPLACE MEDIA</span>
      <small>${hint}</small>
    </div>`;
}

/* ---------------- Theme Switcher ---------------- */
const themeMeta = {
  riviera: "#f7f4ee",
  lagoon: "#071d3a",
  nocturne: "#0b0a0d",
};

function setTheme(name) {
  document.documentElement.setAttribute("data-theme", name);
  if (state.data) state.data.theme = name;
  $$(".theme-sq").forEach((b) => b.classList.toggle("is-active", b.dataset.setTheme === name));
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", themeMeta[name] || "#f7f4ee");
}

/* =========================================================
   RENDERERS
   ========================================================= */
function renderHero() {
  const h = state.data.hero;
  $("#introKicker").textContent = state.data.intro.kicker;
  const [firstName, ...rest] = state.data.intro.name.split(" ");
  $("#introName").innerHTML = `${firstName} <span class="leopard-fill">${rest.join(" ")}</span>`;

  $("#heroEyebrow").textContent = h.eyebrow;
  $("#heroL1").textContent = h.headlineLine1;
  $("#heroL2").textContent = h.headlineLine2;
  $("#heroStatement").textContent = h.statement;
  $("#heroSub").textContent = h.subcopy;

  $("#heroFocal").innerHTML = `
    ${mediaTag(h.focal.src, h.focal.type, h.focal.caption)}
    ${uploadSlot("hero.focal", "Upload a portrait of you")}
    <figcaption class="plate-placard">
      <span>${h.focal.label}</span>
      <small>${h.focal.caption}</small>
    </figcaption>`;

  $("#heroSwatch").innerHTML = `
    ${mediaTag(h.swatch.src, h.swatch.type, h.swatch.caption)}
    ${uploadSlot("hero.swatch", "Upload texture or Pinterest study")}
    <figcaption class="plate-placard">
      <span>${h.swatch.label}</span>
      <small>${h.swatch.caption}</small>
    </figcaption>`;
}

function renderEthos() {
  const e = state.data.ethos;
  $("#ethosRoom").textContent = e.room;

  const hotWords = new Set(["taste", "favorite", "creators", "brand"]);
  const tealWords = new Set(["attention", "design", "positioning", "back"]);
  $("#manifesto").innerHTML = e.statement
    .split(/\s+/)
    .map((w) => {
      const clean = w.toLowerCase().replace(/[^a-z]/g, "");
      const cls = hotWords.has(clean) ? " is-hot" : tealWords.has(clean) ? " is-teal" : "";
      return `<span class="w${cls}">${w}</span>`;
    })
    .join(" ");

  $("#materialsGrid").innerHTML = e.materials
    .map(
      (m, i) => `
      <figure class="mat-plate">
        <div class="mat-plate-media" data-cursor="MATERIAL">
          ${mediaTag(m.src, m.type, m.name)}
          ${uploadSlot(`ethos.materials.${i}`, "Swap material or Pinterest save")}
        </div>
        <figcaption class="mat-plate-foot">
          <span>${m.code}</span>
          <strong>${m.name}</strong>
        </figcaption>
      </figure>`
    )
    .join("");
}

function updateGalleryIndicator(idx) {
  const total = state.data.plates.length;
  const clamped = Math.max(0, Math.min(total - 1, idx));
  state.activePlate = clamped;
  $("#galleryCounter").textContent = `PLATE ${String(clamped + 1).padStart(2, "0")} · ${String(total).padStart(2, "0")}`;
  const pct = ((clamped + 1) / total) * 100;
  $("#galleryRailFill").style.width = `${pct}%`;
}

function renderExhibition() {
  const track = $("#galleryTrack");
  track.innerHTML = state.data.plates
    .map(
      (p, i) => `
      <article class="plate-card" data-accent="${p.accent}" data-plate-idx="${i}">
        <div class="plate-media" data-cursor="PLATE 0${i + 1}">
          ${mediaTag(p.src, p.type, p.title)}
          ${uploadSlot(`plates.${i}`, "Drop campaign visual, deck slide, or video")}
          <span class="plate-num-tag">${p.number}</span>
        </div>
        <div class="plate-info">
          <div>
            <div class="plate-cat">${p.category}</div>
            <div class="plate-org">${p.org}</div>
            <h3 class="plate-title">${p.title}</h3>
            <p class="plate-summary">${p.summary}</p>
            <ul class="plate-bullets">
              ${p.highlights.map((h) => `<li>${h}</li>`).join("")}
            </ul>
          </div>
          <div>
            <div class="tag-matrix">
              ${p.tools.map((t) => `<span class="tag-sq">${t}</span>`).join("")}
            </div>
            <div class="plate-actions">
              ${
                p.liveMicrosite
                  ? `<a href="${p.liveMicrosite}" class="arch-btn arch-btn--fuchsia arch-btn--sm" data-cursor="OPEN">
                      <span>${p.liveMicrositeLabel}</span>
                      <i data-lucide="arrow-up-right" style="width:13px;height:13px;"></i>
                    </a>`
                  : ""
              }
              <button class="arch-btn arch-btn--sm" type="button" data-open-plate="${p.id}">CASE BRIEF</button>
            </div>
          </div>
        </div>
      </article>`
    )
    .join("");

  $$("[data-open-plate]", track).forEach((btn) =>
    btn.addEventListener("click", () => {
      const p = state.data.plates.find((x) => x.id === btn.dataset.openPlate);
      if (p) openModal(p);
    })
  );

  updateGalleryIndicator(0);
}

function renderScreening() {
  const grid = $("#screeningGrid");
  grid.innerHTML = state.data.reels
    .map((r, i) => {
      const vid = isVideo(r.src, r.type);
      return `
      <article class="reel-frame reveal-up" data-accent="${r.accent}">
        <div class="reel-head">
          <span class="reel-idx">${r.index}</span>
          <span class="reel-tag">${r.tag}</span>
        </div>
        <div class="reel-stage" data-cursor="${vid ? "PLAY" : "SCREEN"}">
          ${vid ? `<video src="${r.src}" playsinline loop muted data-reel="${r.id}"></video>` : `<img src="${r.src}" alt="${r.title}" loading="lazy" />`}
          ${uploadSlot(`reels.${i}`, "Upload .MP4, .MOV, or still cover")}
          <button class="reel-play" type="button" data-play="${r.id}">
            <i data-lucide="play" style="width:12px;height:12px;"></i>
            <span>${vid ? "PLAY FILM" : "ADD VIDEO"}</span>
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
      if (!v) {
        showToast("Toggle CURATOR (bottom right) to upload your .mp4 or .mov into this slot.");
        return;
      }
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
      <div class="practice-row reveal-up" data-accent="${p.accent}">
        <span class="pr-num">${p.num}</span>
        <h3 class="pr-title">${p.title}</h3>
        <p class="pr-desc">${p.desc}</p>
        <span class="pr-scope">${p.scope}</span>
      </div>`
    )
    .join("");
}

function renderProvenance() {
  $("#metricsStrip").innerHTML = state.data.metrics
    .map(
      (m) => `
      <div class="metric-cell">
        <div class="metric-val">${m.value}</div>
        <div class="metric-lbl">${m.label}</div>
        <div class="metric-det">${m.detail}</div>
      </div>`
    )
    .join("");

  const r = state.data.resume;
  $("#resumeExperience").innerHTML = r.experience
    .map((job) => {
      const hidden = state.resumeFilter !== "all" && !job.tags.includes(state.resumeFilter) ? "is-hidden" : "";
      return `
      <article class="job-row ${hidden}">
        <div class="job-date">${job.date}<span class="job-loc">${job.loc}</span></div>
        <div>
          <div class="job-org">${job.org} ${job.orgSub ? `<small>(${job.orgSub})</small>` : ""}</div>
          <div class="job-role">${job.role}</div>
          <ul class="job-list">${job.bullets.map((b) => `<li>${b}</li>`).join("")}</ul>
        </div>
      </article>`;
    })
    .join("");

  $("#resumeEducation").innerHTML = r.education
    .map(
      (ed) => `
      <div class="edu-item">
        <div class="edu-org">${ed.org}</div>
        <div class="edu-role">${ed.role}</div>
        <div class="edu-meta">${ed.loc} · ${ed.date}</div>
        ${ed.bullets.map((b) => `<p>${b}</p>`).join("")}
      </div>`
    )
    .join("");

  $("#resumeSkills").innerHTML = `
    <div class="skill-block"><div class="skill-lbl">Creative &amp; Content</div><div class="skill-txt">${r.skills.creative}</div></div>
    <div class="skill-block"><div class="skill-lbl">Analytics &amp; Technical</div><div class="skill-txt">${r.skills.analytics}</div></div>
    <div class="skill-block"><div class="skill-lbl">Interests</div><div class="skill-txt">${r.skills.interests}</div></div>`;
}

function refreshIcons() {
  if (window.lucide) window.lucide.createIcons();
}

function renderAll() {
  renderHero();
  renderEthos();
  renderExhibition();
  renderScreening();
  renderPractice();
  renderProvenance();
  refreshIcons();
}

function rerenderAfterUpload() {
  renderAll();
  $$(".reveal-up").forEach((el) => {
    el.style.opacity = "1";
    el.style.transform = "none";
  });
  $$(".manifesto .w").forEach((el) => (el.style.opacity = "1"));
  setupHorizontalGallery();
  if (ScrollTrigger) ScrollTrigger.refresh();
}

/* =========================================================
   CASE BRIEF MODAL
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
    ${p.liveMicrosite ? `<a href="${p.liveMicrosite}" class="arch-btn arch-btn--fuchsia arch-btn--sm">${p.liveMicrositeLabel}</a>` : ""}`;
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
   HORIZONTAL GALLERY WALK (Desktop Pinned Scroll + Mobile Snap)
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

  const isDesktop = window.innerWidth > 960 && gsap && ScrollTrigger && !reduceMotion;
  if (!isDesktop) {
    // Native horizontal snap tracking on mobile/tablet
    viewport.onscroll = () => {
      const maxScroll = Math.max(1, viewport.scrollWidth - viewport.clientWidth);
      const progress = viewport.scrollLeft / maxScroll;
      const idx = Math.round(progress * (state.data.plates.length - 1));
      updateGalleryIndicator(idx);
    };
    return;
  }

  viewport.onscroll = null;
  const getDistance = () => Math.max(0, track.scrollWidth - viewport.clientWidth);

  const tween = gsap.to(track, {
    x: () => -getDistance(),
    ease: "none",
    scrollTrigger: {
      trigger: "#gallerySticky",
      start: "top top+=66",
      end: () => `+=${Math.max(400, getDistance() * 1.05)}`,
      pin: true,
      scrub: 0.9,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        const idx = Math.round(self.progress * (state.data.plates.length - 1));
        updateGalleryIndicator(idx);
        $("#galleryRailFill").style.width = `${Math.max(12, self.progress * 100)}%`;
      },
    },
  });
  state.galleryST = tween.scrollTrigger;
}

function stepGallery(delta) {
  const total = state.data.plates.length;
  const next = Math.max(0, Math.min(total - 1, state.activePlate + delta));

  if (state.galleryST) {
    const start = state.galleryST.start;
    const end = state.galleryST.end;
    const targetY = start + (next / Math.max(1, total - 1)) * (end - start);
    if (state.lenis) state.lenis.scrollTo(targetY, { duration: 0.9 });
    else window.scrollTo({ top: targetY, behavior: "smooth" });
  } else {
    const viewport = $("#galleryViewport");
    const cards = $$(".plate-card", viewport);
    if (cards[next]) cards[next].scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    updateGalleryIndicator(next);
  }
}

/* =========================================================
   QUIET MONOLITH INTRO & SCROLL CHOREOGRAPHY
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
  gsap.set("#introKicker", { opacity: 0, y: 10 });
  gsap.set("#introName", { y: "105%" });
  gsap.set("#introBeam", { width: "0%" });
  gsap.set(".hero-title-l1, .hero-title-l2", { yPercent: 105 });
  gsap.set(".room-tag, .hero-statement, .hero-sub, .hero-actions, .hero-index, .hero-focal, .hero-swatch", { opacity: 0, y: 20 });

  state.introTl?.kill();
  const tl = gsap.timeline({
    onComplete: () => {
      intro.style.display = "none";
      document.body.classList.remove("is-locked");
      state.lenis?.start();
      if (ScrollTrigger) ScrollTrigger.refresh();
    },
  });
  state.introTl = tl;

  tl.to("#introKicker", { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 0.05)
    .to("#introName", { y: "0%", duration: 0.72, ease: "power4.out" }, 0.12)
    .to("#introBeam", { width: "100%", duration: 0.75, ease: "power2.inOut" }, 0.25)
    .to(intro, { yPercent: -100, duration: 0.85, ease: "power4.inOut" }, "+=0.14")
    .to(".hero-title-l1, .hero-title-l2", { yPercent: 0, duration: 0.85, stagger: 0.1, ease: "power4.out" }, "-=0.45")
    .to(".room-tag, .hero-statement, .hero-sub, .hero-actions, .hero-index", { opacity: 1, y: 0, duration: 0.65, stagger: 0.06, ease: "power3.out" }, "-=0.6")
    .to(".hero-focal, .hero-swatch", { opacity: 1, y: 0, duration: 0.8, stagger: 0.12, ease: "power3.out" }, "-=0.6");
}

function initScrollAnimations() {
  if (!gsap) {
    $$(".reveal-up").forEach((el) => { el.style.opacity = "1"; el.style.transform = "none"; });
    $$(".manifesto .w").forEach((el) => (el.style.opacity = "1"));
    return;
  }
  if (ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

  if (window.Lenis && !reduceMotion) {
    state.lenis = new window.Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    state.lenis.on("scroll", () => ScrollTrigger && ScrollTrigger.update());
    gsap.ticker.add((time) => state.lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  if (!ScrollTrigger || reduceMotion) {
    $$(".reveal-up").forEach((el) => { el.style.opacity = "1"; el.style.transform = "none"; });
    $$(".manifesto .w").forEach((el) => (el.style.opacity = "1"));
    return;
  }

  // Room II Manifesto word-by-word illumination
  gsap.to(".manifesto .w", {
    opacity: 1,
    stagger: 0.08,
    ease: "none",
    scrollTrigger: { trigger: "#manifesto", start: "top 88%", end: "bottom 68%", scrub: true },
  });

  // Subtle architectural expanding unmask (B) on Material Plates
  $$(".mat-plate-media").forEach((el, i) => {
    gsap.fromTo(
      el,
      { clipPath: "inset(18% 12% 18% 12%)" },
      {
        clipPath: "inset(0% 0% 0% 0%)",
        duration: 1.0,
        delay: i * 0.08,
        ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 88%", once: true },
      }
    );
  });

  // General reveals
  $$(".reveal-up").forEach((el) => {
    gsap.to(el, {
      opacity: 1,
      y: 0,
      duration: 0.8,
      ease: "power3.out",
      scrollTrigger: { trigger: el, start: "top 90%", once: true },
    });
  });

  setupHorizontalGallery();

  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      setupHorizontalGallery();
      ScrollTrigger.refresh();
    }, 220);
  });
}

/* =========================================================
   CURSOR, DRAWER & INTERACTIONS
   ========================================================= */
function initCursor() {
  const box = $("#cursorBox");
  const txt = $("#cursorText");
  if (!box || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  let touched = false;
  let mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my;

  addEventListener("touchstart", () => {
    touched = true;
    box.classList.remove("is-on");
  }, { passive: true });

  addEventListener("mousemove", (e) => {
    if (touched) return;
    mx = e.clientX;
    my = e.clientY;
    box.classList.add("is-on");
  });

  document.addEventListener("mouseover", (e) => {
    const t = e.target.closest("[data-cursor]");
    const plain = e.target.closest("a, button");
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
  if (open) state.lenis?.stop();
  else state.lenis?.start();
}

/* =========================================================
   PIXIE DUST: twinkling stars + cursor sparkle trail
   ========================================================= */
const sparkleColors = ["var(--turquoise)", "var(--fuchsia)", "var(--chartreuse)", "var(--ocean)", "#e8c46a"];
const sparkleGlyphs = ["✦", "✧", "⋆", "✦"];

function initSparkles() {
  if (reduceMotion) return;
  $$(".sparkle-field").forEach((field) => {
    const count = Number(field.dataset.sparkles || 12);
    const edges = field.dataset.zone === "edges";
    let html = "";
    for (let i = 0; i < count; i++) {
      const x = edges ? (i % 3 === 0 ? Math.random() * 6 : 64 + Math.random() * 34) : Math.random() * 100;
      const y = Math.random() * 100;
      const s = 8 + Math.random() * 14;
      const d = 2.4 + Math.random() * 3.2;
      const delay = Math.random() * 4;
      const c = sparkleColors[i % sparkleColors.length];
      const g = sparkleGlyphs[i % sparkleGlyphs.length];
      html += `<span class="twinkle" style="left:${x}%;top:${y}%;--s:${s}px;--d:${d}s;--delay:${delay}s;--c:${c}">${g}</span>`;
    }
    field.innerHTML = html;
  });
}

function initPixieDust() {
  if (reduceMotion || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  let last = 0;
  let live = 0;
  addEventListener("mousemove", (e) => {
    const now = performance.now();
    if (now - last < 45 || live > 26) return;
    last = now;
    const p = document.createElement("span");
    p.className = "pixie";
    p.textContent = sparkleGlyphs[Math.floor(Math.random() * sparkleGlyphs.length)];
    p.style.left = `${e.clientX + (Math.random() * 16 - 8)}px`;
    p.style.top = `${e.clientY + (Math.random() * 16 - 8)}px`;
    p.style.setProperty("--c", sparkleColors[Math.floor(Math.random() * sparkleColors.length)]);
    p.style.setProperty("--s", `${8 + Math.random() * 9}px`);
    p.style.setProperty("--dx", `${Math.random() * 30 - 15}px`);
    p.style.setProperty("--dy", `${20 + Math.random() * 30}px`);
    document.body.appendChild(p);
    live++;
    setTimeout(() => {
      p.remove();
      live--;
    }, 950);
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
    console.error("Failed loading portfolio.json", err);
    $("#intro").style.display = "none";
    return;
  }

  setTheme(state.data.theme || "riviera");
  renderAll();
  initCursor();
  initSparkles();
  initPixieDust();

  // Theme switches (navbar + mobile drawer)
  $$("[data-set-theme]").forEach((btn) =>
    btn.addEventListener("click", () => {
      setTheme(btn.dataset.setTheme);
      showToast(`Gallery palette: ${btn.dataset.setTheme.replace("-", " ")}`);
    })
  );

  // Copy chroma swatches
  $$(".chroma-chip").forEach((chip) =>
    chip.addEventListener("click", () => {
      navigator.clipboard?.writeText(chip.dataset.hex);
      showToast(`Copied ${chip.dataset.hex}`);
    })
  );

  // Gallery arrows
  $("#galPrev").addEventListener("click", () => stepGallery(-1));
  $("#galNext").addEventListener("click", () => stepGallery(1));

  // Resume filter tabs
  $$("#resumeFilters .tab-line").forEach((tab) =>
    tab.addEventListener("click", () => {
      $$("#resumeFilters .tab-line").forEach((t) => t.classList.remove("is-active"));
      tab.classList.add("is-active");
      state.resumeFilter = tab.dataset.filter;
      renderProvenance();
      ScrollTrigger?.refresh();
    })
  );

  // Copy email
  $("#copyEmailBtn").addEventListener("click", () => {
    navigator.clipboard?.writeText(state.data.profile.email);
    showToast("Copied madsyyoung@gmail.com");
  });

  // Mobile drawer & smooth anchors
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
    if (!id || id === "#") return;
    const target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    toggleDrawer(true);
    if (state.lenis) state.lenis.scrollTo(target, { offset: id === "#top" ? 0 : -66, duration: 1.15 });
    else target.scrollIntoView({ behavior: "smooth" });
  });

  $("#introSkip").addEventListener("click", () => state.introTl?.progress(1));
  $("#replayIntroBtn").addEventListener("click", () => playIntro());

  initCurator({ state, rerender: rerenderAfterUpload, showToast });
  initScrollAnimations();
  playIntro();
}

boot();
