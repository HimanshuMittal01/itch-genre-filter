(() => {
  const TTL_MS = 21 * 24 * 3600 * 1000; // saved tags expire after 3 weeks
  const CONCURRENCY = 2; // lookups running at once
  const GAP_MS = 500; // pause after each lookup
  const BACKOFF_MS = 30000; // pause if itch.io says "too many requests"

  const norm = (s) =>
    (s || "")
      .toLowerCase()
      .replace(/&/g, "and")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");

  let block = new Set();
  const cache = new Map(); // game id -> { t: [tags], ts }
  const failed = new Set(); // ids we could not look up this session
  const queued = new Set();
  const queue = [];
  let active = 0;
  let pausedUntil = 0;

  // ---------- verdicts ----------

  function verdict(cell) {
    const genre = norm(cell.querySelector(".game_genre")?.textContent);
    if (genre && block.has(genre)) return "hide";
    const c = cache.get(cell.dataset.game_id);
    if (c && Date.now() - c.ts < TTL_MS) {
      return c.t.some((t) => block.has(t)) ? "hide" : "show";
    }
    return "unknown";
  }

  function apply(cell) {
    const id = cell.dataset.game_id;
    if (!id) return;
    const v = block.size ? verdict(cell) : "show";
    const pending = v === "unknown" && !failed.has(id);
    cell.classList.toggle("igf-hidden", v === "hide");
    cell.classList.toggle("igf-pending", pending);
    if (pending) viewObserver.observe(cell);
    else viewObserver.unobserve(cell);
  }

  function applyAll() {
    document.querySelectorAll(".game_cell[data-game_id]").forEach(apply);
    updateBadge();
  }

  function applyId(id) {
    document
      .querySelectorAll(`.game_cell[data-game_id="${CSS.escape(id)}"]`)
      .forEach(apply);
  }

  // ---------- background lookups ----------

  const viewObserver = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        viewObserver.unobserve(e.target);
        enqueue(e.target);
      }
    },
    { rootMargin: "300px" }
  );

  function enqueue(cell) {
    const id = cell.dataset.game_id;
    if (queued.has(id)) return;
    const url = cell.querySelector("a.game_link, a.title, .game_title a")?.href;
    if (!url) {
      failed.add(id);
      apply(cell);
      return;
    }
    queued.add(id);
    queue.push({ id, url });
    pump();
  }

  function pump() {
    const now = Date.now();
    if (now < pausedUntil) {
      setTimeout(pump, pausedUntil - now + 50);
      return;
    }
    while (active < CONCURRENCY && queue.length) {
      const job = queue.shift();
      active++;
      lookup(job).finally(() => {
        setTimeout(() => {
          active--;
          updateBadge();
          pump();
        }, GAP_MS);
      });
    }
    updateBadge();
  }

  async function lookup(job) {
    let res;
    try {
      res = await chrome.runtime.sendMessage({ type: "tags", url: job.url });
    } catch (e) {
      res = { ok: false, status: 0 };
    }
    if (res && res.ok) {
      const entry = { t: res.tags, ts: Date.now() };
      cache.set(job.id, entry);
      try {
        chrome.storage.local.set({ ["g" + job.id]: entry });
      } catch (e) {}
      queued.delete(job.id);
    } else if (res && res.status === 429) {
      queue.unshift(job); // try again after the pause
      pausedUntil = Date.now() + BACKOFF_MS;
    } else {
      failed.add(job.id);
      queued.delete(job.id);
    }
    applyId(job.id);
  }

  // ---------- status badge ----------

  let badge;
  function updateBadge() {
    if (!badge) {
      badge = document.createElement("div");
      badge.id = "igf-badge";
      badge.title = "Click to show or hide filtered games";
      badge.addEventListener("click", () => {
        document.documentElement.classList.toggle("igf-reveal");
        updateBadge();
      });
      document.body.appendChild(badge);
    }
    const checking = queue.length + active;
    const hidden = document.querySelectorAll(".game_cell.igf-hidden").length;
    if (!checking && !hidden) {
      badge.style.display = "none";
      return;
    }
    const revealed = document.documentElement.classList.contains("igf-reveal");
    const parts = [];
    if (checking) parts.push(`Checking ${checking}`);
    parts.push(`${hidden} ${revealed ? "filtered (shown)" : "hidden"}`);
    badge.textContent = parts.join(" · ");
    badge.style.display = "block";
  }

  // ---------- startup ----------

  function setBlock(list) {
    block = new Set((list || []).map(norm).filter(Boolean));
  }

  async function init() {
    const [sync, local] = await Promise.all([
      chrome.storage.sync.get({ blocklist: [] }),
      chrome.storage.local.get(null),
    ]);
    setBlock(sync.blocklist);

    const expired = [];
    const now = Date.now();
    for (const [k, v] of Object.entries(local)) {
      if (k[0] !== "g" || !v || !Array.isArray(v.t)) continue;
      if (now - v.ts < TTL_MS) cache.set(k.slice(1), v);
      else expired.push(k);
    }
    if (expired.length) chrome.storage.local.remove(expired);

    applyAll();

    // Infinite scroll: handle cards as itch.io adds them.
    new MutationObserver((muts) => {
      let touched = false;
      for (const m of muts) {
        for (const n of m.addedNodes) {
          if (n.nodeType !== 1) continue;
          if (n.matches?.(".game_cell[data-game_id]")) {
            apply(n);
            touched = true;
          }
          n.querySelectorAll?.(".game_cell[data-game_id]").forEach((c) => {
            apply(c);
            touched = true;
          });
        }
      }
      if (touched) updateBadge();
    }).observe(document.body, { childList: true, subtree: true });

    // Blocklist edited in the popup: re-check the page straight away.
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area === "sync" && changes.blocklist) {
        setBlock(changes.blocklist.newValue);
        applyAll();
      }
    });
  }

  init();
})();
