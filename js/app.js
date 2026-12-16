import { initCurator } from "./curator.js";

const state = {
  data: null,
  activeWorld: 0,
  resumeFilter: "all",
  lenis: null,
  introTl: null,
  heroPlayed: false,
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
  toastTimer = setTimeout(() => toastEl.classList.remove("is-show"), 3200);
}

/* ---------------- Helpers ---------------- */
const isVideo = (src, type) => type === "video" || /\.(mp4|mov|webm|m4v)(\?|$)/i.test(src || "");

function media(src, type, alt = "") {
  return isVideo(src, type)
    ? `<video src="${src}" muted loop playsinline autoplay></video>`
    : `<img src="${src}" alt="${alt}" loading="lazy" />`;
}

function uploadSlot(path, hint = "Tap or drop a photo or video") {
  return `<div class="upload-trigger" data-upload-target="${path}">
      <i data-lucide="image-plus" style="width:22px;height:22px;"></i>
      <span>Replace</span><small>${hint}</small>
    </div>`;
}

function splitChars(el, text) {
  el.innerHTML = text
    .split(" ")
    .map(
      (word) =>
        `<span class="word">${[...word].map((c) => `<span class="char">${c}</span>`).join("")}</span>`
    )
    .join(" ");
}

/* ---------------- Theme ---------------- */
const themeColors = { "after-dark": "#0c0908", "leopard-lounge": "#120d09", "velvet-oxblood": "#1a0709" };
function setTheme(name) {
  document.documentElement.setAttribute("data-theme", name);
  if (state.data) state.data.theme = name;
  $$(".theme-dot").forEach((d) => d.classList.toggle("is-active", d.dataset.setTheme === name));
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", themeColors[name] || "#0c0908");
}

/* =========================================================
   RENDER
   ========================================================= */
const polaroidLayout = [
  { rot: -6, tape: "leopard" },
  { rot: 7, tape: "lace" },
  { rot: 3, tape: "lace" },
  { rot: -4, tape: "leopard" },
];

function renderIntro() {
  splitChars($("#introName"), state.data.intro.name);
  $("#introInvite").textContent = state.data.intro.invite;
  $("#introLine").textContent = state.data.intro.line;
}

function renderHero() {
  const h = state.data.hero;
  $("#heroEyebrow").textContent = h.eyebrow;
  splitChars($("#heroFirst"), h.nameLine1);
  splitChars($("#heroLast"), h.nameLine2);
  $("#heroTagline").textContent = h.tagline;
  $("#heroSub").textContent = h.subcopy;

  const collage = $("#heroCollage");
  $$(".polaroid", collage).forEach((p) => p.remove());
  const html = h.collage
    .map((item, i) => {
      const layout = polaroidLayout[i % polaroidLayout.length];
      const isStandin = /portrait-standin/.test(item.src);
      return `
      <figure class="polaroid polaroid--${i + 1}" style="rotate:${layout.rot}deg" data-cursor="${item.label}">
        <span class="tape ${layout.tape === "lace" ? "tape--lace" : ""}"></span>
        <div class="polaroid-media">
          ${media(item.src, item.type, item.caption)}
          ${i === 0 && isStandin ? `<span class="polaroid-ph">Your photo here</span>` : ""}
          ${uploadSlot(`hero.collage.${i}`, i === 0 ? "Drop a portrait of you" : "Drop a photo or short loop")}
        </div>
        <figcaption class="polaroid-cap">
          <span class="script">${item.caption}</span>
          <span class="mono">${item.label}</span>
        </figcaption>
      </figure>`;
    })
    .join("");
  collage.insertAdjacentHTML("afterbegin", html);
}

function renderTicker() {
  const words = ["Pop-ups", "Creator gifting", "Short-form edits", "Launch pages", "Brand worlds", "Guest lists", "Trend reports"];
  const run = words.map((w) => `<span class="ticker-item">${w} <span class="star">✦</span></span>`).join("");
  $("#tickerTrack").innerHTML = run + run;
}

function renderTaste() {
  const m = state.data.manifesto;
  $("#tasteKicker").textContent = m.kicker;
  $("#tastePortrait").innerHTML = `${media(m.portrait.src, m.portrait.type, m.portrait.caption)}${uploadSlot("manifesto.portrait", "Drop a photo of you")}`;

  const accent = new Set(["leopard", "print", "lace", "direct", "flash", "vintage", "film", "best", "night", "stop"]);
  $("#manifesto").innerHTML = m.text
    .split(/\s+/)
    .map((w) => {
      const key = w.toLowerCase().replace(/[^a-z]/g, "");
      return `<span class="w${accent.has(key) ? " is-accent" : ""}">${w}</span>`;
    })
    .join(" ");

  const styles = ["chip--leopard", "", "chip--cherry", "", "chip--gold", ""];
  $("#tasteChips").innerHTML = m.tastes
    .map((t, i) => {
      const r = ((i * 37) % 9) - 4;
      return `<span class="chip ${styles[i % styles.length]}" style="--r:${r}deg">${t}</span>`;
    })
    .join("");
}

function renderServices() {
  $("#services").innerHTML = state.data.services
    .map(
      (s) => `
      <div class="service" data-cursor="${s.tag}">
        <span class="service-num">${s.num}</span>
        <h3 class="service-title">${s.title}</h3>
        <p class="service-desc">${s.desc}</p>
        <span class="service-tag">${s.tag}</span>
      </div>`
    )
    .join("");
}

function renderCampaigns() {
  const wrap = $("#campaigns");
  wrap.innerHTML = state.data.campaigns
    .map(
      (c, i) => `
      <article class="event reveal" style="--i:${i}">
        <div class="event-media" data-cursor="View">
          ${media(c.src, c.type, c.title)}
          ${uploadSlot(`campaigns.${i}`, "Drop a slide, photo, or video")}
          <span class="event-badge">${c.category}</span>
        </div>
        <div class="event-body">
          <div class="event-num">${c.number}</div>
          <div class="event-org">${c.org}</div>
          <h3 class="event-title">${c.title}</h3>
          <p class="event-summary">${c.summary}</p>
          <ul class="event-list">${c.highlights.map((h) => `<li>${h}</li>`).join("")}</ul>
          <div class="pills">${c.tools.map((t) => `<span class="pill">${t}</span>`).join("")}</div>
          <div class="event-actions">
            ${c.liveMicrosite ? `<a href="${c.liveMicrosite}" class="btn btn-accent btn-sm" data-cursor="Enter"><span>${c.liveMicrositeLabel}</span><i data-lucide="arrow-up-right" style="width:14px;height:14px;"></i></a>` : ""}
            <button class="btn btn-ghost btn-sm" type="button" data-open-case="${c.id}">Case brief</button>
          </div>
        </div>
      </article>`
    )
    .join("");

  $$("[data-open-case]", wrap).forEach((btn) =>
    btn.addEventListener("click", () => {
      const c = state.data.campaigns.find((x) => x.id === btn.dataset.openCase);
      if (c) openModal(c);
    })
  );
}

function renderReels() {
  const grid = $("#reelsGrid");
  grid.innerHTML = state.data.reels
    .map((r, i) => {
      const vid = isVideo(r.src, r.type);
      return `
      <article class="reel reveal">
        <div class="phone" data-cursor="${vid ? "Play" : "Preview"}">
          <div class="phone-notch"></div>
          <div class="phone-screen">
            ${vid ? `<video src="${r.src}" playsinline loop muted data-reel="${r.id}"></video>` : `<img src="${r.src}" alt="${r.title}" loading="lazy" />`}
            ${uploadSlot(`reels.${i}`, "Drop an .mp4 / .mov or cover")}
            <button class="phone-play" type="button" data-play="${r.id}" aria-label="Play ${r.title}">
              <i data-lucide="play" style="width:20px;height:20px;margin-left:2px;"></i>
            </button>
            <div class="phone-overlay">
              <div class="phone-tag">${r.tag}</div>
              <div class="phone-title">${r.title}</div>
              <div class="phone-sub">${r.subtitle}</div>
            </div>
          </div>
        </div>
        <div class="reel-meta">0${i + 1} · ${r.tools}</div>
      </article>`;
    })
    .join("");

  $$("[data-play]", grid).forEach((btn) =>
    btn.addEventListener("click", () => {
      const v = grid.querySelector(`[data-reel="${btn.dataset.play}"]`);
      if (!v) {
        showToast("Turn on Curator (bottom right) and drop your video into this phone.");
        return;
      }
      if (v.paused) {
        v.muted = false;
        v.play();
        btn.style.opacity = "0";
      } else {
        v.pause();
        btn.style.opacity = "1";
      }
    })
  );
}

function renderWorlds() {
  const boards = state.data.moodboards;
  const active = boards[state.activeWorld] || boards[0];
  const ai = boards.indexOf(active);

  $("#worldsTabs").innerHTML = boards
    .map((b, i) => `<button class="tab ${i === ai ? "is-active" : ""}" data-world="${i}" type="button">${b.tab}</button>`)
    .join("");

  $("#worldsBody").innerHTML = `
    <div>
      <div class="kicker">${active.eyebrow}</div>
      <h3 class="world-title">${active.title}</h3>
      <p class="world-desc">${active.description}</p>
      <div class="palette">
        ${active.palette.map((hex) => `<div class="swatch" style="background:${hex}" data-hex="${hex}" title="Copy ${hex}"><span>${hex}</span></div>`).join("")}
      </div>
    </div>
    <div class="world-images">
      ${active.images
        .map(
          (img, j) => `
        <div class="world-img" data-cursor="Curate">
          ${media(img.src, img.type, img.caption)}
          ${uploadSlot(`moodboards.${ai}.images.${j}`, "Drop a Pinterest save")}
          <div class="world-cap">${img.caption}</div>
        </div>`
        )
        .join("")}
    </div>`;

  $$("[data-world]").forEach((btn) =>
    btn.addEventListener("click", () => {
      state.activeWorld = Number(btn.dataset.world);
      renderWorlds();
      icons();
      if (gsap) gsap.from("#worldsBody > *", { opacity: 0, y: 20, duration: 0.6, stagger: 0.08, ease: "power3.out" });
    })
  );

  $$("[data-hex]").forEach((el) =>
    el.addEventListener("click", () => {
      navigator.clipboard?.writeText(el.dataset.hex);
      showToast(`Copied ${el.dataset.hex}`);
    })
  );
}

function renderReceipt() {
  const rows = state.data.metrics
    .map(
      (m) => `
      <div class="r-row">
        <span class="r-label">${m.label}<small>${m.detail}</small></span>
        <span class="r-dots"></span>
        <span class="r-val">${m.value}</span>
      </div>`
    )
    .join("");

  $("#receipt").innerHTML = `
    <div class="receipt-head">
      <div class="r-title">Madyson Young</div>
      <div class="r-sub">Brand · Events · Content</div>
    </div>
    <div class="r-sep"></div>
    ${rows}
    <div class="r-sep"></div>
    <div class="r-total"><span>TOTAL</span><strong>HIRE HER</strong></div>
    <div class="r-barcode"></div>
    <div class="r-thanks">thank you, come again</div>`;
}

function renderResume() {
  const r = state.data.resume;
  $("#resumeExperience").innerHTML = r.experience
    .map((job) => {
      const hidden = state.resumeFilter !== "all" && !job.tags.includes(state.resumeFilter) ? "is-hidden" : "";
      return `
      <article class="job ${hidden}">
        <div class="job-date">${job.date}<span class="job-loc">${job.loc}</span></div>
        <div>
          <div class="job-org">${job.org} ${job.orgSub ? `<small>(${job.orgSub})</small>` : ""}</div>
          <div class="job-role">${job.role}</div>
          <ul class="job-bullets">${job.bullets.map((b) => `<li>${b}</li>`).join("")}</ul>
        </div>
      </article>`;
    })
    .join("");

  $("#resumeEducation").innerHTML = r.education
    .map(
      (e) => `
      <div class="edu">
        <div class="edu-org">${e.org}</div>
        <div class="edu-role">${e.role}</div>
        <div class="edu-meta">${e.loc} · ${e.date}</div>
        ${e.bullets.map((b) => `<p>${b}</p>`).join("")}
      </div>`
    )
    .join("");

  $("#resumeSkills").innerHTML = `
    <div class="skill"><div class="skill-label">Creative &amp; Content</div><div class="skill-text">${r.skills.creative}</div></div>
    <div class="skill"><div class="skill-label">Analytics &amp; Technical</div><div class="skill-text">${r.skills.analytics}</div></div>
    <div class="skill"><div class="skill-label">Interests</div><div class="skill-text">${r.skills.interests}</div></div>`;
}

function icons() {
  if (window.lucide) window.lucide.createIcons();
}

function renderAll() {
  renderIntro();
  renderHero();
  renderTicker();
  renderTaste();
  renderServices();
  renderCampaigns();
  renderReels();
  renderWorlds();
  renderReceipt();
  renderResume();
  icons();
}

/* Used by Curator after uploads: re-render and make everything visible without replaying. */
function rerender() {
  renderAll();
  showEverything();
  if (ScrollTrigger) ScrollTrigger.refresh();
}

function showEverything() {
  $$(".reveal").forEach((el) => {
    el.style.opacity = "1";
    el.style.transform = "none";
  });
  $$(".manifesto .w").forEach((el) => (el.style.opacity = "1"));
  $$(".hero-name .char, .polaroid, .badge, .hero-copy > *").forEach((el) => {
    el.style.opacity = "1";
  });
}

/* =========================================================
   MODAL
   ========================================================= */
const modal = $("#caseModal");
function openModal(c) {
  $("#modalBody").innerHTML = `
    <div class="modal-media">${media(c.src, c.type, c.title)}</div>
    <div class="kicker">${c.category}</div>
    <h3 class="event-title">${c.title}</h3>
    <div class="event-org">${c.org}</div>
    <p class="event-summary">${c.summary}</p>
    <ul class="event-list">${c.highlights.map((h) => `<li>${h}</li>`).join("")}</ul>
    <div class="pills">${c.tools.map((t) => `<span class="pill">${t}</span>`).join("")}</div>
    ${c.liveMicrosite ? `<a href="${c.liveMicrosite}" class="btn btn-accent btn-sm">${c.liveMicrositeLabel}</a>` : ""}`;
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
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeModal();
    closeMenu();
  }
});

/* =========================================================
   INTERACTIONS: cursor, spotlight, flash, nav, menu
   ========================================================= */
function initCursor() {
  const cursor = $("#cursor");
  const label = $("#cursorLabel");
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  let mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my;
  let touched = false;
  addEventListener("touchstart", () => {
    touched = true;
    cursor.classList.remove("is-on");
  }, { passive: true });
  addEventListener("mousemove", (e) => {
    if (touched) return;
    mx = e.clientX;
    my = e.clientY;
    cursor.classList.add("is-on");
  });
  document.addEventListener("mouseover", (e) => {
    const t = e.target.closest("[data-cursor]");
    if (t && !document.body.classList.contains("curator-active")) {
      label.textContent = t.dataset.cursor;
      cursor.classList.add("is-big");
    } else {
      cursor.classList.remove("is-big");
    }
  });
  (function tick() {
    cx += (mx - cx) * 0.2;
    cy += (my - cy) * 0.2;
    cursor.style.transform = `translate(${cx}px, ${cy}px) translate(-50%, -50%)`;
    requestAnimationFrame(tick);
  })();
  cursor.style.left = "0";
  cursor.style.top = "0";
}

function initSpotlight() {
  const hero = $("#hero");
  const spot = $("#spotlight");
  hero.addEventListener("mousemove", (e) => {
    const r = hero.getBoundingClientRect();
    spot.style.setProperty("--mx", `${e.clientX - r.left}px`);
    spot.style.setProperty("--my", `${e.clientY - r.top}px`);
  });
}

function initFlash() {
  const hero = $("#hero");
  const flash = $("#flash");
  hero.addEventListener("click", (e) => {
    if (e.target.closest("a, button, .upload-trigger") || document.body.classList.contains("curator-active")) return;
    flash.style.setProperty("--fx", `${e.clientX}px`);
    flash.style.setProperty("--fy", `${e.clientY}px`);
    if (!gsap) return;
    gsap.fromTo(flash, { opacity: 0.92 }, { opacity: 0, duration: 0.7, ease: "power2.out" });
    $$(".polaroid").forEach((p) => {
      gsap.to(p, {
        rotation: gsap.utils.random(-5, 5),
        x: gsap.utils.random(-10, 10),
        duration: 0.6,
        ease: "back.out(2)",
      });
    });
  });
}

function initNav() {
  const nav = $("#nav");
  let lastY = 0;
  const onScroll = () => {
    const y = window.scrollY;
    nav.classList.toggle("is-scrolled", y > 40);
    const hide = y > lastY && y > 500 && !document.body.classList.contains("menu-open");
    nav.classList.toggle("is-hidden", hide);
    lastY = y;
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

function openMenu() {
  document.body.classList.add("menu-open");
  $("#menu").setAttribute("aria-hidden", "false");
  $("#burger").setAttribute("aria-expanded", "true");
  state.lenis?.stop();
  if (gsap) gsap.fromTo(".menu-link", { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.06, ease: "power3.out", delay: 0.15 });
}

function closeMenu() {
  if (!document.body.classList.contains("menu-open")) return;
  document.body.classList.remove("menu-open");
  $("#menu").setAttribute("aria-hidden", "true");
  $("#burger").setAttribute("aria-expanded", "false");
  state.lenis?.start();
}

function scrollToTarget(id) {
  const el = document.querySelector(id);
  if (!el) return;
  if (state.lenis) state.lenis.scrollTo(el, { offset: id === "#top" ? 0 : -10, duration: 1.4 });
  else el.scrollIntoView({ behavior: "smooth" });
}

function initAnchors() {
  $("#burger").addEventListener("click", () => (document.body.classList.contains("menu-open") ? closeMenu() : openMenu()));
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute("href");
    if (!id || id === "#") return;
    e.preventDefault();
    closeMenu();
    setTimeout(() => scrollToTarget(id), document.body.classList.contains("menu-open") ? 250 : 0);
  });
}

/* =========================================================
   MOTION: intro invitation, hero entrance, scroll
   ========================================================= */
function heroTimeline() {
  const tl = gsap.timeline({ defaults: { ease: "power4.out" } });
  const path = $("#squigglePath");
  const len = path.getTotalLength();
  gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });

  tl.fromTo(".eyebrow", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.7 }, 0)
    .fromTo(
      "#heroFirst .char",
      { yPercent: 110, opacity: 0, rotate: 8 },
      { yPercent: 0, opacity: 1, rotate: 0, duration: 1, stagger: 0.045 },
      0.05
    )
    .fromTo(
      "#heroLast .char",
      { yPercent: 120, opacity: 0, rotate: -10, scale: 0.9 },
      { yPercent: 0, opacity: 1, rotate: 0, scale: 1, duration: 1.1, stagger: 0.06 },
      0.25
    )
    .fromTo(".hero-tagline, .hero-sub, .hero-ctas, .flash-hint", { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 0.8, stagger: 0.08, ease: "power3.out" }, 0.6)
    .fromTo(
      ".polaroid",
      { opacity: 0, y: 160, rotation: () => gsap.utils.random(-25, 25), scale: 0.85 },
      { opacity: 1, y: 0, rotation: 0, scale: 1, duration: 1.2, stagger: 0.12, ease: "expo.out" },
      0.35
    )
    .fromTo(".badge", { opacity: 0, scale: 0.3, rotate: -90 }, { opacity: 1, scale: 1, rotate: 0, duration: 1, ease: "back.out(1.8)" }, 1)
    .to(path, { strokeDashoffset: 0, duration: 2.2, ease: "power2.inOut" }, 0.4)
    .fromTo(".scroll-cue", { opacity: 0 }, { opacity: 1, duration: 0.6 }, 1.4)
    .add(() => {
      state.heroPlayed = true;
      $$(".polaroid").forEach((p, i) => {
        gsap.to(p, { y: "+=10", duration: 2.6 + i * 0.45, ease: "sine.inOut", yoyo: true, repeat: -1, delay: i * 0.2 });
      });
    });
  return tl;
}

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

  const card = $(".intro-card");
  const counter = { v: 0 };
  const countEl = $("#introCount");

  gsap.set(".intro-panel--left, .intro-panel--right", { xPercent: 0 });
  gsap.set([card, ".intro-corner"], { opacity: 1, y: 0, scale: 1 });
  gsap.set(".intro-lace", { opacity: 0 });
  gsap.set("#introInvite, #introLine", { yPercent: 110 });
  gsap.set("#introName .char", { opacity: 0, y: 40, rotate: 6, filter: "blur(8px)" });
  gsap.set(".intro-rule", { width: 0 });
  gsap.set("#introSeal", { scale: 0, rotate: -40, opacity: 0 });
  gsap.set(".eyebrow, #heroFirst .char, #heroLast .char, .hero-tagline, .hero-sub, .hero-ctas, .flash-hint, .polaroid, .badge, .scroll-cue", { opacity: 0 });

  state.introTl?.kill();
  const tl = gsap.timeline({
    onComplete: () => {
      intro.style.display = "none";
      document.body.classList.remove("is-locked");
      state.lenis?.start();
    },
  });
  state.introTl = tl;

  tl.to(".intro-lace", { opacity: 0.4, duration: 1.4, ease: "power2.out" }, 0)
    .to("#introInvite", { yPercent: 0, duration: 0.9, ease: "power4.out" }, 0.15)
    .to("#introLine", { yPercent: 0, duration: 0.8, ease: "power4.out" }, 0.45)
    .to("#introName .char", { opacity: 1, y: 0, rotate: 0, filter: "blur(0px)", duration: 0.8, stagger: 0.045, ease: "power3.out" }, 0.6)
    .to(counter, { v: 100, duration: 2.1, ease: "power2.inOut", onUpdate: () => (countEl.textContent = String(Math.round(counter.v)).padStart(2, "0")) }, 0)
    .to(".intro-rule", { width: "min(420px, 60vw)", duration: 0.9, ease: "power3.inOut" }, 1.15)
    .to("#introSeal", { scale: 1, rotate: -12, opacity: 1, duration: 0.55, ease: "back.out(2.4)" }, 1.7)
    .to(card, { x: -3, duration: 0.05, yoyo: true, repeat: 3 }, 1.78)
    .to([card, ".intro-corner"], { opacity: 0, y: -14, duration: 0.5, ease: "power2.in" }, "+=0.45")
    .to(".intro-lace", { opacity: 0, duration: 0.5 }, "<")
    .to(".intro-panel--left", { xPercent: -101, duration: 1.15, ease: "power4.inOut" }, "-=0.05")
    .to(".intro-panel--right", { xPercent: 101, duration: 1.15, ease: "power4.inOut" }, "<")
    .add(heroTimeline(), "-=0.7");
}

function initScroll() {
  if (!gsap) {
    showEverything();
    return;
  }
  if (ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

  if (window.Lenis && !reduceMotion) {
    state.lenis = new window.Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    state.lenis.on("scroll", () => ScrollTrigger && ScrollTrigger.update());
    gsap.ticker.add((time) => state.lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  if (!ScrollTrigger || reduceMotion) {
    showEverything();
    return;
  }

  // Hero name drifts apart as you scroll away
  gsap.to("#heroFirst", { xPercent: -8, ease: "none", scrollTrigger: { trigger: "#hero", start: "top top", end: "bottom top", scrub: 1 } });
  gsap.to("#heroLast", { xPercent: 10, ease: "none", scrollTrigger: { trigger: "#hero", start: "top top", end: "bottom top", scrub: 1 } });
  gsap.to(".hero-lace--tr", { yPercent: 30, rotate: -2, ease: "none", scrollTrigger: { trigger: "#hero", start: "top top", end: "bottom top", scrub: 1 } });

  // Section heads + generic reveals
  $$(".section-head, .taste-portrait-wrap, .worlds-shell, .receipt, .side-box, .rsvp-inner > *").forEach((el) => el.classList.add("reveal"));
  $$(".reveal").forEach((el) => {
    gsap.to(el, { opacity: 1, y: 0, duration: 1, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 88%", once: true } });
  });

  // Manifesto: words light up as you read
  gsap.to(".manifesto .w", {
    opacity: 1,
    stagger: 0.1,
    ease: "none",
    scrollTrigger: { trigger: "#manifesto", start: "top 82%", end: "bottom 50%", scrub: true },
  });

  // Taste chips pop like confetti
  gsap.from(".chip", {
    opacity: 0,
    scale: 0.5,
    y: 30,
    duration: 0.7,
    stagger: 0.05,
    ease: "back.out(2)",
    scrollTrigger: { trigger: "#tasteChips", start: "top 90%", once: true },
  });

  // Guest list rows slide in
  gsap.from(".service", {
    opacity: 0,
    x: -40,
    duration: 0.9,
    stagger: 0.1,
    ease: "power3.out",
    scrollTrigger: { trigger: "#services", start: "top 85%", once: true },
  });

  // Arch portrait gentle parallax
  gsap.fromTo("#tastePortrait img, #tastePortrait video", { scale: 1.15, yPercent: -6 }, { scale: 1.05, yPercent: 6, ease: "none", scrollTrigger: { trigger: "#taste", start: "top bottom", end: "bottom top", scrub: 1 } });

  // RSVP script swings in
  gsap.from(".rsvp-script", { rotate: -8, scale: 0.8, opacity: 0, duration: 1.2, ease: "expo.out", scrollTrigger: { trigger: "#rsvp", start: "top 75%", once: true } });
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

  setTheme(state.data.theme || "after-dark");
  renderAll();
  initCursor();
  initSpotlight();
  initFlash();
  initNav();
  initAnchors();

  $$(".theme-dot").forEach((dot) =>
    dot.addEventListener("click", () => {
      setTheme(dot.dataset.setTheme);
      showToast(`Mood: ${dot.getAttribute("aria-label").replace(" mood", "")}`);
    })
  );

  $$("#resumeFilters .filter").forEach((btn) =>
    btn.addEventListener("click", () => {
      $$("#resumeFilters .filter").forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      state.resumeFilter = btn.dataset.filter;
      renderResume();
      ScrollTrigger?.refresh();
    })
  );

  $("#copyEmailBtn").addEventListener("click", () => {
    navigator.clipboard?.writeText(state.data.profile.email);
    showToast("Copied madsyyoung@gmail.com");
  });

  $("#introSkip").addEventListener("click", () => state.introTl?.progress(1));
  $("#replayIntroBtn").addEventListener("click", () => {
    gsap?.killTweensOf(".polaroid");
    playIntro();
  });

  initCurator({ state, rerender, showToast });
  initScroll();
  playIntro();
}

boot();
