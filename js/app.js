import { initCurator } from "./curator.js";

const state = {
  data: null,
  activeMoodboardIndex: 0,
  activeResumeFilter: "all",
  lenis: null,
};

const toastEl = document.getElementById("toast");
let toastTimer = null;

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add("is-show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("is-show"), 3200);
}

function renderMediaTag(src, type, alt = "", videoAttrs = "muted loop playsinline autoplay") {
  const isVideo = type === "video" || /\.(mp4|mov|webm|m4v)(\?|$)/i.test(src || "");
  if (isVideo) {
    return `<video src="${src}" ${videoAttrs}></video>`;
  }
  return `<img src="${src}" alt="${alt}" loading="lazy" />`;
}

function uploadOverlayHtml(targetKey, hint = "Click or drop photo / video") {
  return `
    <div class="upload-trigger" data-upload-target="${targetKey}">
      <i data-lucide="upload-cloud" style="width:22px;height:22px;"></i>
      <span>Replace Media</span>
      <small>${hint}</small>
    </div>
  `;
}

function setTheme(themeName) {
  document.documentElement.setAttribute("data-theme", themeName);
  if (state.data) state.data.theme = themeName;
  document.querySelectorAll(".theme-dot").forEach((dot) => {
    dot.classList.toggle("is-active", dot.getAttribute("data-set-theme") === themeName);
  });
}

/* ===== RENDERERS ===== */
function renderHero() {
  const { hero } = state.data;
  document.getElementById("heroEyebrow").textContent = hero.eyebrow;
  document.getElementById("heroL1").textContent = hero.headlineLine1;
  document.getElementById("heroL2").textContent = hero.headlineLine2;
  document.getElementById("heroAccent").textContent = hero.headlineAccent;
  document.getElementById("heroSub").textContent = hero.subcopy;

  const gallery = document.getElementById("heroGallery");
  gallery.innerHTML = hero.frames
    .map(
      (f, i) => `
      <div class="hero-frame reveal-up" data-cursor="VIEW" data-parallax="${i === 1 ? -24 : 18}">
        ${renderMediaTag(f.src, f.type, f.caption)}
        ${uploadOverlayHtml(`hero:${f.id}`, "Drop photo or short loop video")}
        <div class="frame-caption">
          <span class="frame-label">${f.label}</span>
          <span class="frame-title">${f.caption}</span>
        </div>
      </div>
    `
    )
    .join("");
}

function renderMetrics() {
  const grid = document.getElementById("metricsGrid");
  grid.innerHTML = state.data.metrics
    .map(
      (m) => `
      <div class="metric-card reveal-up">
        <div class="metric-value">${m.value}</div>
        <div class="metric-label">${m.label}</div>
        <div class="metric-detail">${m.detail}</div>
      </div>
    `
    )
    .join("");
}

function renderReels() {
  const grid = document.getElementById("reelsGrid");
  grid.innerHTML = state.data.reels
    .map((r, idx) => {
      const isVid = r.type === "video" || /\.(mp4|mov|webm|m4v)(\?|$)/i.test(r.src || "");
      return `
      <article class="reel-card reveal-up">
        <div class="phone-bezel" data-cursor="${isVid ? "PLAY" : "PREVIEW"}">
          <div class="phone-notch"></div>
          <div class="phone-screen">
            ${
              isVid
                ? `<video src="${r.src}" playsinline loop muted data-reel-video="${r.id}"></video>`
                : `<img src="${r.src}" alt="${r.title}" loading="lazy" />`
            }
            ${uploadOverlayHtml(`reel:${r.id}`, "Upload .MP4, .MOV, or cover image")}
            <button class="phone-play-btn" type="button" data-reel-play="${r.id}" aria-label="Play ${r.title}">
              <i data-lucide="play" style="width:20px;height:20px;margin-left:2px;"></i>
            </button>
            <div class="phone-overlay">
              <div class="phone-tag">${r.tag}</div>
              <div class="phone-title">${r.title}</div>
              <div class="phone-sub">${r.subtitle}</div>
            </div>
          </div>
        </div>
        <div class="reel-meta">
          <span>0${idx + 1} · ${r.tools}</span>
        </div>
      </article>
    `;
    })
    .join("");

  // Wire play buttons
  grid.querySelectorAll("[data-reel-play]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-reel-play");
      const vid = grid.querySelector(`[data-reel-video="${id}"]`);
      if (vid) {
        if (vid.paused) {
          vid.muted = false;
          vid.play();
          btn.style.opacity = "0.25";
        } else {
          vid.pause();
          btn.style.opacity = "1";
        }
      } else {
        showToast("Turn on Curator Mode (bottom-right) to drop your .mp4 or .mov video right into this phone!");
      }
    });
  });
}

function renderCampaigns() {
  const list = document.getElementById("campaignsList");
  list.innerHTML = state.data.campaigns
    .map(
      (c) => `
      <article class="campaign-card reveal-up">
        <div class="campaign-media" data-cursor="EXPLORE">
          ${renderMediaTag(c.src, c.type, c.title)}
          ${uploadOverlayHtml(`campaign:${c.id}`, "Drop campaign slide, photo, or video")}
          <div class="campaign-badge">${c.category}</div>
        </div>
        <div class="campaign-content">
          <div class="campaign-num">${c.number}</div>
          <div class="campaign-org">${c.org}</div>
          <h3 class="campaign-title">${c.title}</h3>
          <p class="campaign-summary">${c.summary}</p>
          <ul class="campaign-highlights">
            ${c.highlights.map((h) => `<li>${h}</li>`).join("")}
          </ul>
          <div class="pill-row">
            ${c.tools.map((t) => `<span class="pill">${t}</span>`).join("")}
          </div>
          <div class="campaign-actions">
            ${
              c.liveMicrosite
                ? `<a href="${c.liveMicrosite}" class="btn btn-accent">
                    <span>${c.liveMicrositeLabel}</span>
                    <i data-lucide="arrow-up-right" style="width:15px;height:15px;"></i>
                  </a>`
                : ""
            }
            <button class="btn btn-outline" type="button" data-open-case="${c.id}">
              <span>View Case Brief</span>
            </button>
          </div>
        </div>
      </article>
    `
    )
    .join("");

  list.querySelectorAll("[data-open-case]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const camp = state.data.campaigns.find((c) => c.id === btn.getAttribute("data-open-case"));
      if (camp) openCaseModal(camp);
    });
  });
}

function renderMoodboards() {
  const tabsEl = document.getElementById("moodboardTabs");
  const contentEl = document.getElementById("moodboardContent");
  const boards = state.data.moodboards;

  tabsEl.innerHTML = boards
    .map(
      (b, idx) => `
      <button class="tab-btn ${idx === state.activeMoodboardIndex ? "is-active" : ""}" data-mb-idx="${idx}" type="button">
        ${b.tab}
      </button>
    `
    )
    .join("");

  const active = boards[state.activeMoodboardIndex] || boards[0];
  contentEl.innerHTML = `
    <div>
      <div class="section-kicker">${active.eyebrow}</div>
      <h3 class="campaign-title" style="margin-bottom:12px;">${active.title}</h3>
      <p class="campaign-summary">${active.description}</p>
      <div class="palette-row">
        ${active.palette
          .map(
            (hex) => `
          <div class="swatch" style="background:${hex};" data-copy-hex="${hex}" title="Copy ${hex}">
            <span>${hex}</span>
          </div>
        `
          )
          .join("")}
      </div>
    </div>
    <div class="moodboard-images">
      ${active.images
        .map(
          (img) => `
        <div class="mb-img-card" data-cursor="CURATE">
          ${renderMediaTag(img.src, img.type || "image", img.caption)}
          ${uploadOverlayHtml(`moodboard:${img.id}`, "Drop Pinterest inspo or template")}
          <div class="mb-img-cap">${img.caption}</div>
        </div>
      `
        )
        .join("")}
    </div>
  `;

  tabsEl.querySelectorAll("[data-mb-idx]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.activeMoodboardIndex = Number(btn.getAttribute("data-mb-idx"));
      renderMoodboards();
      if (window.lucide) window.lucide.createIcons();
    });
  });

  contentEl.querySelectorAll("[data-copy-hex]").forEach((el) => {
    el.addEventListener("click", () => {
      const hex = el.getAttribute("data-copy-hex");
      navigator.clipboard?.writeText(hex);
      showToast(`Copied swatch ${hex}`);
    });
  });
}

function renderResume() {
  const expEl = document.getElementById("resumeExperience");
  const eduEl = document.getElementById("resumeEducation");
  const skillsEl = document.getElementById("resumeSkills");
  const { resume } = state.data;

  expEl.innerHTML = resume.experience
    .map((item) => {
      const hidden =
        state.activeResumeFilter !== "all" && !item.tags.includes(state.activeResumeFilter)
          ? "is-hidden"
          : "";
      return `
        <article class="resume-item ${hidden}">
          <div class="resume-row-top">
            <div class="resume-org">
              ${item.org} ${item.orgSub ? `<span class="resume-org-sub">(${item.orgSub})</span>` : ""}
            </div>
            <div class="resume-loc">${item.loc}</div>
          </div>
          <div class="resume-row-role">
            <div class="resume-role">${item.role}</div>
            <div class="resume-date">${item.date}</div>
          </div>
          <ul class="resume-bullets">
            ${item.bullets.map((b) => `<li>${b}</li>`).join("")}
          </ul>
        </article>
      `;
    })
    .join("");

  eduEl.innerHTML = resume.education
    .map(
      (ed) => `
      <div class="edu-block">
        <div style="font-weight:700;font-size:14.5px;margin-bottom:2px;">${ed.org}</div>
        <div style="font-family:var(--font-serif);font-style:italic;font-size:1.12rem;color:var(--accent);">${ed.role}</div>
        <div style="font-family:var(--font-mono);font-size:10.5px;color:var(--text-muted);margin:4px 0 8px;">${ed.loc} · ${ed.date}</div>
        ${ed.bullets.map((b) => `<p style="font-size:13px;color:var(--text-muted);">${b}</p>`).join("")}
      </div>
    `
    )
    .join("");

  skillsEl.innerHTML = `
    <div class="skill-group">
      <div class="skill-group-label">Creative &amp; Content</div>
      <div class="skill-group-text">${resume.skills.creative}</div>
    </div>
    <div class="skill-group">
      <div class="skill-group-label">Analytics &amp; Technical</div>
      <div class="skill-group-text">${resume.skills.analytics}</div>
    </div>
    <div class="skill-group">
      <div class="skill-group-label">Interests</div>
      <div class="skill-group-text">${resume.skills.interests}</div>
    </div>
  `;
}

function renderAll() {
  renderHero();
  renderMetrics();
  renderReels();
  renderCampaigns();
  renderMoodboards();
  renderResume();
  if (window.lucide) window.lucide.createIcons();
}

/* ===== CASE MODAL ===== */
const caseModal = document.getElementById("caseModal");
const modalBody = document.getElementById("modalBody");
const closeModalBtn = document.getElementById("closeModalBtn");

function openCaseModal(camp) {
  modalBody.innerHTML = `
    <div class="modal-media">${renderMediaTag(camp.src, camp.type, camp.title)}</div>
    <div class="section-kicker">${camp.category}</div>
    <h3 class="campaign-title" style="margin-bottom:8px;">${camp.title}</h3>
    <div class="campaign-org" style="margin-bottom:16px;">${camp.org}</div>
    <p class="campaign-summary">${camp.summary}</p>
    <ul class="campaign-highlights">
      ${camp.highlights.map((h) => `<li>${h}</li>`).join("")}
    </ul>
    <div class="pill-row">${camp.tools.map((t) => `<span class="pill">${t}</span>`).join("")}</div>
    ${
      camp.liveMicrosite
        ? `<a href="${camp.liveMicrosite}" class="btn btn-accent"><span>${camp.liveMicrositeLabel}</span></a>`
        : ""
    }
  `;
  caseModal.classList.add("is-open");
  caseModal.setAttribute("aria-hidden", "false");
}

function closeCaseModal() {
  caseModal.classList.remove("is-open");
  caseModal.setAttribute("aria-hidden", "true");
}

closeModalBtn.addEventListener("click", closeCaseModal);
caseModal.addEventListener("click", (e) => {
  if (e.target === caseModal) closeCaseModal();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeCaseModal();
});

/* ===== CUSTOM EDITORIAL CURSOR ===== */
function initCursor() {
  const cursor = document.getElementById("cursorFollower");
  if (!cursor || !window.matchMedia("(hover: hover)").matches) return;

  let mx = window.innerWidth / 2;
  let my = window.innerHeight / 2;
  let cx = mx;
  let cy = my;

  window.addEventListener("mousemove", (e) => {
    mx = e.clientX;
    my = e.clientY;
    cursor.classList.add("is-visible");
  });

  document.addEventListener("mouseover", (e) => {
    const target = e.target.closest("[data-cursor]");
    if (target) {
      cursor.textContent = target.getAttribute("data-cursor");
      cursor.classList.add("is-pill");
    } else {
      cursor.textContent = "";
      cursor.classList.remove("is-pill");
    }
  });

  function tick() {
    cx += (mx - cx) * 0.18;
    cy += (my - cy) * 0.18;
    cursor.style.left = `${cx}px`;
    cursor.style.top = `${cy}px`;
    requestAnimationFrame(tick);
  }
  tick();
}

/* ===== GSAP INTRO & SCROLL CHOREOGRAPHY ===== */
let introTimeline = null;

function playIntro(immediate = false) {
  const preloader = document.getElementById("preloader");
  const nameEl = document.getElementById("preloaderName");
  const subEl = document.getElementById("preloaderSub");
  const barEl = document.getElementById("preloaderBar");
  const counterEl = document.getElementById("preloaderCounter");

  if (!window.gsap || immediate) {
    preloader.style.display = "none";
    return;
  }

  const gsap = window.gsap;
  preloader.style.display = "flex";
  gsap.set(preloader, { yPercent: 0 });
  gsap.set(nameEl, { y: "110%" });
  gsap.set(subEl, { opacity: 0, y: 12 });
  gsap.set(barEl, { width: "0%" });
  gsap.set(".hero-line", { y: "110%" });
  gsap.set(".hero-side, .hero-frame", { opacity: 0, y: 28 });

  const counterObj = { val: 0 };
  if (introTimeline) introTimeline.kill();

  introTimeline = gsap.timeline({
    onComplete: () => {
      preloader.style.display = "none";
    },
  });

  introTimeline
    .to(nameEl, { y: "0%", duration: 0.78, ease: "power4.out" })
    .to(subEl, { opacity: 1, y: 0, duration: 0.5, ease: "power3.out" }, "-=0.45")
    .to(
      barEl,
      {
        width: "100%",
        duration: 1.05,
        ease: "power2.inOut",
      },
      "-=0.4"
    )
    .to(
      counterObj,
      {
        val: 100,
        duration: 1.05,
        ease: "power2.inOut",
        onUpdate: () => {
          counterEl.textContent = `${String(Math.round(counterObj.val)).padStart(2, "0")}%`;
        },
      },
      "<"
    )
    .to(preloader, { yPercent: -100, duration: 0.9, ease: "power4.inOut" }, "+=0.1")
    .to(".hero-line", { y: "0%", duration: 0.85, stagger: 0.08, ease: "power4.out" }, "-=0.45")
    .to(".hero-side", { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" }, "-=0.6")
    .to(".hero-frame", { opacity: 1, y: 0, duration: 0.85, stagger: 0.1, ease: "power3.out" }, "-=0.55");
}

function initScrollAnimations() {
  if (!window.gsap) return;
  const gsap = window.gsap;
  if (window.ScrollTrigger) {
    gsap.registerPlugin(window.ScrollTrigger);
  }

  // Smooth scrolling via Lenis
  if (window.Lenis) {
    state.lenis = new window.Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    state.lenis.on("scroll", () => {
      if (window.ScrollTrigger) window.ScrollTrigger.update();
    });
    gsap.ticker.add((time) => {
      state.lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);
  }

  if (!window.ScrollTrigger) return;

  // Reveal elements gently on scroll
  document.querySelectorAll(".section .reveal-up, .metrics-section .reveal-up").forEach((el) => {
    gsap.fromTo(
      el,
      { opacity: 0, y: 34 },
      {
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: {
          trigger: el,
          start: "top 88%",
          once: true,
        },
      }
    );
  });

  // Subtle parallax on hero editorial frames
  document.querySelectorAll("[data-parallax]").forEach((el) => {
    const shift = Number(el.getAttribute("data-parallax") || 0);
    gsap.to(el, {
      y: shift,
      ease: "none",
      scrollTrigger: {
        trigger: ".hero-gallery",
        start: "top bottom",
        end: "bottom top",
        scrub: 1.2,
      },
    });
  });
}

/* ===== BOOTSTRAP ===== */
async function boot() {
  try {
    const res = await fetch("data/portfolio.json?t=" + Date.now());
    state.data = await res.json();
  } catch (err) {
    console.error("Failed to load portfolio.json", err);
    return;
  }

  setTheme(state.data.theme || "editorial-cream");
  renderAll();
  initCursor();

  // Theme dot switchers
  document.querySelectorAll(".theme-dot").forEach((dot) => {
    dot.addEventListener("click", () => {
      const next = dot.getAttribute("data-set-theme");
      setTheme(next);
      showToast(`Switched palette to ${next.replace("-", " ")}`);
    });
  });

  // Resume filters
  document.querySelectorAll("#resumeFilters .filter-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      document.querySelectorAll("#resumeFilters .filter-pill").forEach((p) => p.classList.remove("is-active"));
      pill.classList.add("is-active");
      state.activeResumeFilter = pill.getAttribute("data-filter");
      renderResume();
    });
  });

  // Copy email
  document.getElementById("copyEmailBtn").addEventListener("click", () => {
    navigator.clipboard?.writeText(state.data.profile.email);
    showToast("Copied madsyyoung@gmail.com to clipboard!");
  });

  // Skip / Replay intro
  document.getElementById("skipIntroBtn").addEventListener("click", () => {
    if (introTimeline) introTimeline.progress(1);
  });

  document.getElementById("replayIntroBtn").addEventListener("click", () => {
    window.scrollTo({ top: 0 });
    playIntro(false);
  });

  // Smooth anchor scrolling
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (e) => {
      const targetId = anchor.getAttribute("href");
      if (!targetId || targetId === "#") return;
      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        e.preventDefault();
        if (state.lenis) {
          state.lenis.scrollTo(targetEl, { offset: -74 });
        } else {
          targetEl.scrollIntoView({ behavior: "smooth" });
        }
      }
    });
  });

  initCurator({ state, renderAll, showToast });
  initScrollAnimations();
  playIntro(false);
}

boot();
