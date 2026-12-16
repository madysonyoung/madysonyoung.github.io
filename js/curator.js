// Local Curator Studio: upload media into any slot and edit copy, then persist to data/portfolio.json.
// Media slots carry data-upload-target="<dot.path>" pointing at an object with { src, type }.

function resolvePath(root, path) {
  return path.split(".").reduce((acc, key) => {
    if (acc == null) return undefined;
    return /^\d+$/.test(key) ? acc[Number(key)] : acc[key];
  }, root);
}

function setByPath(root, path, value) {
  const parts = path.split(".");
  const last = parts.pop();
  const parent = resolvePath(root, parts.join("."));
  if (parent != null) parent[/^\d+$/.test(last) ? Number(last) : last] = value;
}

export function initCurator({ state, rerender, showToast }) {
  const dock = document.getElementById("curatorDock");
  const toggleBtn = document.getElementById("toggleCuratorBtn");
  const saveBtn = document.getElementById("saveCuratorBtn");
  const fileInput = document.getElementById("hiddenFileInput");

  let curatorOn = false;
  let serverAvailable = false;
  let activeTarget = null;

  // Only show the dock when running on the local curator server.
  fetch("/api/health")
    .then((r) => (r.ok ? r.json() : null))
    .then((res) => {
      serverAvailable = Boolean(res && res.curatorAvailable);
      dock.classList.toggle("is-hidden", !serverAvailable);
    })
    .catch(() => dock.classList.add("is-hidden"));

  function setEditable(enabled) {
    document.querySelectorAll("[data-editable]").forEach((el) => {
      el.contentEditable = enabled ? "true" : "false";
      el.spellcheck = enabled;
    });
  }

  function collectText() {
    document.querySelectorAll("[data-editable]").forEach((el) => {
      const path = el.getAttribute("data-editable");
      if (path) setByPath(state.data, path, el.textContent.trim());
    });
  }

  toggleBtn.addEventListener("click", () => {
    curatorOn = !curatorOn;
    document.body.classList.toggle("curator-active", curatorOn);
    toggleBtn.classList.toggle("is-active", curatorOn);
    setEditable(curatorOn);
    showToast(curatorOn ? "Curator on: tap any photo to replace it, or tap outlined text to edit." : "Curator off: viewing as a guest.");
  });

  async function save() {
    collectText();
    if (!serverAvailable) {
      showToast("Run python3 server.py locally to save changes.");
      return;
    }
    try {
      const res = await fetch("/api/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(state.data),
      });
      if (!res.ok) throw new Error("save failed");
      showToast("Saved to data/portfolio.json");
    } catch (err) {
      showToast("Could not save: " + err.message);
    }
  }

  saveBtn.addEventListener("click", save);

  document.addEventListener(
    "click",
    (e) => {
      if (!curatorOn) return;
      const trigger = e.target.closest("[data-upload-target]");
      if (!trigger) return;
      e.preventDefault();
      e.stopPropagation();
      activeTarget = trigger.getAttribute("data-upload-target");
      fileInput.value = "";
      fileInput.click();
    },
    true
  );

  document.addEventListener("dragover", (e) => {
    if (!curatorOn) return;
    const trigger = e.target.closest("[data-upload-target]");
    if (trigger) {
      e.preventDefault();
      trigger.style.background = "rgba(158, 27, 36, 0.6)";
    }
  });

  document.addEventListener("dragleave", (e) => {
    const trigger = e.target.closest("[data-upload-target]");
    if (trigger) trigger.style.background = "";
  });

  document.addEventListener("drop", async (e) => {
    if (!curatorOn) return;
    const trigger = e.target.closest("[data-upload-target]");
    if (!trigger) return;
    e.preventDefault();
    trigger.style.background = "";
    const file = e.dataTransfer?.files?.[0];
    if (file) await upload(file, trigger.getAttribute("data-upload-target"));
  });

  fileInput.addEventListener("change", async () => {
    const file = fileInput.files?.[0];
    if (file && activeTarget) await upload(file, activeTarget);
  });

  async function upload(file, targetPath) {
    showToast(`Uploading ${file.name}...`);
    try {
      collectText();
      const res = await fetch("/api/upload", {
        method: "POST",
        headers: { "Content-Type": file.type || "application/octet-stream", "X-Filename": file.name },
        body: file,
      });
      if (!res.ok) throw new Error("upload failed");
      const result = await res.json();
      const slot = resolvePath(state.data, targetPath);
      if (slot && typeof slot === "object") {
        slot.src = result.src;
        slot.type = result.type;
      }
      rerender();
      setEditable(curatorOn);
      await save();
      showToast(`Added ${file.name}`);
    } catch (err) {
      showToast("Upload failed: " + err.message);
    }
  }

  return { isOn: () => curatorOn, save };
}
