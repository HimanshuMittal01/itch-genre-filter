const box = document.getElementById("list");
const status = document.getElementById("status");
let timer;

chrome.storage.sync.get({ blocklist: [] }).then(({ blocklist }) => {
  box.value = blocklist.join("\n");
});

box.addEventListener("input", () => {
  clearTimeout(timer);
  timer = setTimeout(async () => {
    const blocklist = box.value
      .split(/[\n,]/)
      .map((s) => s.trim())
      .filter(Boolean);
    await chrome.storage.sync.set({ blocklist });
    status.textContent = "Saved";
    setTimeout(() => (status.textContent = ""), 1200);
  }, 400);
});
