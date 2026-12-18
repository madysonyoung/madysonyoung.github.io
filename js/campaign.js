/* =========================================================
   MADYSON YOUNG · CAMPAIGN WORLDS INTERACTIVITY
   Strategy Dossier Tabs · Interactive 12-Door Bloom Advent
   Fullscreen Creative Lightbox · Tap-to-Copy Hex Swatches
   Mobile Drawer · Chic Cursor + Ocean Sun-Glint Sparkles
   ========================================================= */

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------------- Toast ---------------- */
const toastEl = $("#toast");
let toastTimer;
function showToast(msg) {
  if (!toastEl) return;
  toastEl.textContent = msg;
  toastEl.classList.add("is-show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("is-show"), 2600);
}

/* ---------------- Mobile Drawer ---------------- */
function initDrawer() {
  const burger = $("#campBurger");
  const drawer = $("#campDrawer");
  if (!burger || !drawer) return;

  const setOpen = (open) => {
    document.body.classList.toggle("drawer-open", open);
    burger.setAttribute("aria-expanded", String(open));
    drawer.setAttribute("aria-hidden", String(!open));
  };

  burger.addEventListener("click", () => setOpen(!document.body.classList.contains("drawer-open")));
  $$("a", drawer).forEach((a) => a.addEventListener("click", () => setOpen(false)));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setOpen(false);
  });
}

/* ---------------- Condensed Strategy Dossier Tabs ---------------- */
function initDossierTabs() {
  $$("[data-dossier]").forEach((group) => {
    const tabs = $$("[data-tab-target]", group);
    const panels = $$("[data-tab-panel]", group);
    if (!tabs.length || !panels.length) return;

    const activate = (id) => {
      tabs.forEach((btn) => {
        const active = btn.dataset.tabTarget === id;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-selected", String(active));
      });
      panels.forEach((panel) => {
        const active = panel.dataset.tabPanel === id;
        panel.classList.toggle("is-active", active);
        panel.hidden = !active;
      });
    };

    tabs.forEach((btn) => {
      btn.addEventListener("click", () => activate(btn.dataset.tabTarget));
    });
  });
}

/* ---------------- Bloom Interactive 12-Door Advent Calendar ---------------- */
function initBloomAdvent() {
  const doors = $$("[data-advent-door]");
  if (!doors.length) return;

  const setDoor = (btn, open) => {
    btn.classList.toggle("is-open", open);
    btn.setAttribute("aria-expanded", String(open));
  };

  doors.forEach((btn) => {
    btn.addEventListener("click", () => {
      setDoor(btn, !btn.classList.contains("is-open"));
    });
  });

  const openAllBtn = $("#adventOpenAll");
  const exclusivesBtn = $("#adventExclusivesOnly");

  const setModeActive = (activeBtn) => {
    [openAllBtn, exclusivesBtn].forEach((b) => {
      if (b) b.classList.toggle("is-active", b === activeBtn);
    });
  };

  openAllBtn?.addEventListener("click", () => {
    doors.forEach((btn) => setDoor(btn, true));
    setModeActive(openAllBtn);
    showToast("All 12 Bloom doors opened");
  });

  exclusivesBtn?.addEventListener("click", () => {
    doors.forEach((btn) => setDoor(btn, btn.classList.contains("is-gold")));
    setModeActive(exclusivesBtn);
    showToast("Showing 3 Holiday Exclusives (Doors 01, 06 & 12)");
  });
}

/* ---------------- Tap-to-Copy Hex Palette Chips ---------------- */
function initPaletteCopy() {
  $$("[data-copy-hex]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const hex = btn.dataset.copyHex;
      const name = btn.dataset.copyName || "";
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(hex).catch(() => {});
      }
      showToast(`Copied ${hex}${name ? ` · ${name}` : ""}`);
    });
  });
}

/* ---------------- Creative Lightbox ---------------- */
function initLightbox() {
  const lb = $("#creativeLightbox");
  const lbImg = $("#lbImg");
  const lbTitle = $("#lbTitle");
  const lbDesc = $("#lbDesc");
  const lbCounter = $("#lbCounter");
  const triggers = $$("[data-lb-index]");
  if (!lb || !lbImg || !triggers.length) return;

  const slideMap = new Map();
  triggers.forEach((el) => {
    const idx = Number(el.dataset.lbIndex);
    if (!slideMap.has(idx)) {
      slideMap.set(idx, {
        src: el.dataset.lbSrc,
        title: el.dataset.lbTitle || "",
        desc: el.dataset.lbDesc || "",
      });
    }
  });
  const slides = Array.from(slideMap.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([, s]) => s);

  let current = 0;

  const renderSlide = (i) => {
    current = (i + slides.length) % slides.length;
    const s = slides[current];
    lbImg.src = s.src;
    lbImg.alt = s.title;
    if (lbTitle) lbTitle.textContent = s.title;
    if (lbDesc) lbDesc.textContent = s.desc;
    if (lbCounter) {
      lbCounter.textContent = `CREATIVE ${String(current + 1).padStart(2, "0")} / ${String(slides.length).padStart(2, "0")}`;
    }
  };

  const open = (idx) => {
    renderSlide(idx);
    lb.classList.add("is-open");
    lb.setAttribute("aria-hidden", "false");
    document.body.classList.add("lightbox-open");
  };

  const close = () => {
    lb.classList.remove("is-open");
    lb.setAttribute("aria-hidden", "true");
    document.body.classList.remove("lightbox-open");
  };

  triggers.forEach((el) => {
    el.addEventListener("click", () => open(Number(el.dataset.lbIndex)));
    if (el.tagName !== "BUTTON" && el.tagName !== "A") {
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open(Number(el.dataset.lbIndex));
        }
      });
    }
  });

  $("#lbClose")?.addEventListener("click", close);
  $("#lbPrev")?.addEventListener("click", () => renderSlide(current - 1));
  $("#lbNext")?.addEventListener("click", () => renderSlide(current + 1));
  lb.addEventListener("click", (e) => {
    if (e.target === lb) close();
  });

  document.addEventListener("keydown", (e) => {
    if (!lb.classList.contains("is-open")) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") renderSlide(current - 1);
    if (e.key === "ArrowRight") renderSlide(current + 1);
  });
}

/* ---------------- Cursor + Sun-Glint Ocean Sparkles ---------------- */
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
    const plain = e.target.closest("a, button");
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

function initSunGlints() {
  if (reduceMotion || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  let last = 0, live = 0, lastX = -999, lastY = -999;
  addEventListener("mousemove", (e) => {
    const now = performance.now();
    const dist = Math.hypot(e.clientX - lastX, e.clientY - lastY);
    if (now - last < 44 || dist < 10 || live > 24) return;
    last = now;
    lastX = e.clientX;
    lastY = e.clientY;
    const node = document.createElement("span");
    const isMajor = Math.random() < 0.4;
    const dur = isMajor ? 900 + Math.random() * 380 : 660 + Math.random() * 320;
    const sz = isMajor ? 15 + Math.random() * 14 : 8 + Math.random() * 9;
    node.className = isMajor ? "sun-glint sun-glint--star" : "sun-glint";
    node.style.left = `${e.clientX + (Math.random() * 18 - 9)}px`;
    node.style.top = `${e.clientY + (Math.random() * 18 - 9)}px`;
    node.style.setProperty("--sz", `${sz}px`);
    node.style.setProperty("--rot", `${Math.floor(Math.random() * 40 - 20)}deg`);
    node.style.setProperty("--dx", `${Math.random() * 20 - 10}px`);
    node.style.setProperty("--dy", `${Math.random() * 16 - 10}px`);
    node.style.setProperty("--dur", `${dur}ms`);
    document.body.appendChild(node);
    live++;
    setTimeout(() => {
      node.remove();
      live--;
    }, dur + 60);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initDrawer();
  initDossierTabs();
  initBloomAdvent();
  initPaletteCopy();
  initLightbox();
  initCursor();
  initSunGlints();
  if (window.lucide) window.lucide.createIcons();
});
