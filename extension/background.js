// Fetches a game's page and extracts its genre and tags.
// This runs in the background because game pages live on creator
// subdomains (name.itch.io), which the page script cannot fetch directly.

const norm = (s) =>
  (s || "")
    .toLowerCase()
    .replace(/&amp;/g, "and")
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

function parseTags(html) {
  // Narrow to the "More information" table when it is present.
  let s = html;
  const start = html.indexOf("game_info_panel_widget");
  if (start >= 0) {
    s = html.slice(start);
    const end = s.indexOf("</table>");
    if (end > 0) s = s.slice(0, end);
  }
  const out = new Set();
  const re =
    /href="https?:\/\/itch\.io\/[^"]*?\b(?:tag|genre)-([a-z0-9-]+)[^"]*"[^>]*>([^<]*)</gi;
  let m;
  while ((m = re.exec(s))) {
    const slug = norm(m[1]);
    const text = norm(m[2]);
    if (slug) out.add(slug);
    if (text) out.add(text);
  }
  return [...out];
}

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (!msg || msg.type !== "tags") return;
  (async () => {
    try {
      const u = new URL(msg.url);
      const okHost = u.hostname === "itch.io" || u.hostname.endsWith(".itch.io");
      if (u.protocol !== "https:" || !okHost) {
        sendResponse({ ok: false, status: 0 });
        return;
      }
      const r = await fetch(u.href, { credentials: "omit" });
      if (!r.ok) {
        sendResponse({ ok: false, status: r.status });
        return;
      }
      sendResponse({ ok: true, tags: parseTags(await r.text()) });
    } catch (e) {
      sendResponse({ ok: false, status: 0 });
    }
  })();
  return true; // keep the channel open for the async reply
});
