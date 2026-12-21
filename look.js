// Draft mode and its chooser. The pages ship clean. Anywhere except the real
// address (the private preview, a local copy) this switches on the draft marks:
// the yellow "needs confirming" highlights, the held-back details and a chooser
// for a few looks. On lagai-network.org it does nothing at all.
// When the choices are final, set the data-* attributes on <html> in each page.
{
  const root = document.documentElement;
  const LIVE = ["lagai-network.org", "www.lagai-network.org"];
  if (!LIVE.includes(location.hostname)) root.classList.add("draft");
  const GROUPS = [
    { key: "look", label: "Colors", options: [["paper", "Paper (brochure)"], ["ink", "Ink (dark)"]] },
    { key: "layout", label: "Top of page", home: true, options: [["cover", "Brochure cover"], ["side", "Side by side"]] },
    { key: "headline", label: "Tagline", home: true, options: [["c", "AI governance needs the liberal arts."], ["b", "Liberal arts students shaping how AI is governed."], ["a", "Make your voice heard."]] },
    { key: "labels", label: "Red seat labels", home: true, options: [["hover", "On hover or tap"], ["always", "Always showing"]] },
  ];
  if (root.classList.contains("draft")) {
    const KEY = "lag-look-3";
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (_) {}
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (_) {} };
    for (const g of GROUPS) {
      const v = saved[g.key];
      if (g.options.some((o) => o[0] === v)) root.dataset[g.key] = v;
    }
    const build = () => {
      const home = !!document.querySelector("[data-house]");
      const dock = document.createElement("aside");
      dock.className = "looks";
      dock.setAttribute("aria-label", "Draft look chooser");
      const title = document.createElement("strong");
      title.textContent = "Try a look";
      dock.append(title);
      for (const g of GROUPS) {
        if (g.home && !home) continue;
        const label = document.createElement("label");
        const select = document.createElement("select");
        select.id = "look-" + g.key;
        for (const [value, text] of g.options) {
          const o = document.createElement("option");
          o.value = value; o.textContent = text;
          select.append(o);
        }
        select.value = root.dataset[g.key] || g.options[0][0];
        select.addEventListener("change", () => {
          root.dataset[g.key] = select.value;
          saved[g.key] = select.value;
          save();
          document.dispatchEvent(new CustomEvent("lookchange", { detail: { key: g.key, value: select.value } }));
        });
        label.append(g.label, select);
        dock.append(label);
      }
      const toggle = document.createElement("button");
      toggle.type = "button";
      const setShut = (shut) => {
        dock.classList.toggle("shut", shut);
        toggle.textContent = shut ? "Try a different look" : "Hide";
        toggle.setAttribute("aria-expanded", String(!shut));
      };
      toggle.addEventListener("click", () => setShut(!dock.classList.contains("shut")));
      dock.append(toggle);
      setShut(window.matchMedia("(max-width: 640px)").matches);
      document.body.append(dock);
    };
    // A preview can't open a link to a folder ("praxis/"), so point each one at the page inside it.
    const fixLinks = () => {
      for (const a of document.querySelectorAll("a[href]")) {
        const raw = a.getAttribute("href");
        if (/^([a-z][a-z0-9+.-]*:|#|\/)/i.test(raw)) continue;
        const cut = raw.indexOf("#");
        const path = cut < 0 ? raw : raw.slice(0, cut);
        if (path.endsWith("/")) a.setAttribute("href", path + "index.html" + (cut < 0 ? "" : raw.slice(cut)));
      }
    };
    const start = () => { build(); fixLinks(); };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
  }
}
