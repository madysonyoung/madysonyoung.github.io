export function initCurator({ state, renderAll, showToast }) {
  const dock = document.getElementById("curatorDock");
  const toggleBtn = document.getElementById("toggleCuratorBtn");
  const saveBtn = document.getElementById("saveCuratorBtn");
  const fileInput = document.getElementById("hiddenFileInput");

  let curatorOn = false;
  let serverAvailable = false;
  let activeMediaTarget = null;

  // Check if running on local Curator server (hide dock automatically on static public hosts)
  fetch("/api/health")
    .then((r) => (r.ok ? r.json() : null))
    .then((res) => {
      if (res && res.curatorAvailable) {
        serverAvailable = true;
        dock.classList.remove("is-hidden");
      } else {
        dock.classList.add("is-hidden");
      }
    })
    .catch(() => {
      dock.classList.add("is-hidden");
    });

  function setEditableFields(enabled) {
    document.querySelectorAll("[data-editable]").forEach((el) => {
      el.contentEditable = enabled ? "true" : "false";
      el.spellcheck = enabled;
    });
  }

  function applyEditedTextToState() {
    document.querySelectorAll("[data-editable]").forEach((el) => {
      const path = el.getAttribute("data-editable");
      if (!path) return;
      const parts = path.split(".");
      let cursor = state.data;
      for (let i = 0; i < parts.length - 1; i++) {
        cursor = cursor?.[parts[i]];
      }
      if (cursor && parts.length > 0) {
        cursor[parts[parts.length - 1]] = el.textContent.trim();
      }
    });
  }

  toggleBtn.addEventListener("click", () => {
    curatorOn = !curatorOn;
    document.body.classList.toggle("curator-active", curatorOn);
    toggleBtn.classList.toggle("is-active", curatorOn);
    setEditableFields(curatorOn);
    showToast(
      curatorOn
        ? "Curator Mode ON: Click any image/video slot to upload media, or click text to edit."
        : "Curator Mode OFF: Viewing live presentation mode."
    );
  });

  async function saveToRepo() {
    applyEditedTextToState();
    if (!serverAvailable) {
      showToast("Preview mode only (run python3 server.py locally to persist changes).");
      return;
    }
    try {
      const res = await fetch("/api/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(state.data),
      });
      if (!res.ok) throw new Error("Save failed");
      showToast("Saved changes permanently to data/portfolio.json!");
    } catch (err) {
      showToast("Could not save changes: " + err.message);
    }
  }

  saveBtn.addEventListener("click", saveToRepo);

  // Trigger media upload from any curatable slot
  document.addEventListener("click", (e) => {
    const trigger = e.target.closest("[data-upload-target]");
    if (!trigger || !curatorOn) return;
    e.preventDefault();
    e.stopPropagation();
    activeMediaTarget = trigger.getAttribute("data-upload-target");
    fileInput.value = "";
    fileInput.click();
  });

  // Support drag-and-drop directly onto any media slot in Curator Mode
  document.addEventListener("dragover", (e) => {
    if (!curatorOn) return;
    const trigger = e.target.closest("[data-upload-target]");
    if (trigger) {
      e.preventDefault();
      trigger.style.background = "rgba(154, 116, 78, 0.55)";
    }
  });

  document.addEventListener("dragleave", (e) => {
    const trigger = e.target.closest("[data-upload-target]");
    if (trigger) {
      trigger.style.background = "";
    }
  });

  document.addEventListener("drop", async (e) => {
    if (!curatorOn) return;
    const trigger = e.target.closest("[data-upload-target]");
    if (!trigger) return;
    e.preventDefault();
    trigger.style.background = "";
    const file = e.dataTransfer?.files?.[0];
    if (!file) return;
    activeMediaTarget = trigger.getAttribute("data-upload-target");
    await uploadFileToTarget(file, activeMediaTarget);
  });

  fileInput.addEventListener("change", async () => {
    const file = fileInput.files?.[0];
    if (!file || !activeMediaTarget) return;
    await uploadFileToTarget(file, activeMediaTarget);
  });

  function updateMediaInState(targetKey, src, mediaType) {
    const [section, id] = targetKey.split(":");
    if (section === "hero") {
      const item = state.data.hero.frames.find((f) => f.id === id);
      if (item) {
        item.src = src;
        item.type = mediaType;
      }
    } else if (section === "reel") {
      const item = state.data.reels.find((r) => r.id === id);
      if (item) {
        item.src = src;
        item.type = mediaType;
      }
    } else if (section === "campaign") {
      const item = state.data.campaigns.find((c) => c.id === id);
      if (item) {
        item.src = src;
        item.type = mediaType;
      }
    } else if (section === "moodboard") {
      for (const mb of state.data.moodboards) {
        const img = mb.images.find((m) => m.id === id);
        if (img) {
          img.src = src;
          img.type = mediaType;
        }
      }
    }
  }

  async function uploadFileToTarget(file, targetKey) {
    showToast(`Uploading ${file.name}...`);
    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        headers: {
          "Content-Type": file.type || "application/octet-stream",
          "X-Filename": file.name,
        },
        body: file,
      });
      if (!res.ok) throw new Error("Upload failed");
      const result = await res.json();
      updateMediaInState(targetKey, result.src, result.type);
      renderAll();
      setEditableFields(curatorOn);
      await saveToRepo();
      showToast(`Uploaded & saved ${file.name} to media/uploads/!`);
    } catch (err) {
      showToast("Upload failed: " + err.message);
    }
  }

  return {
    isCuratorOn: () => curatorOn,
    saveToRepo,
  };
}
