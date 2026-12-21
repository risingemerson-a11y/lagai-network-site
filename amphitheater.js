// Draws the cover amphitheater from the Praxis brochure: a half circle of
// seating blocks, one dark dot per person, plus the fellowship's seats in red.
// The two things to edit are right here.

const PEOPLE = 2000; // dark dots: the people working full-time on AI risk. The red seats are extra.

// The red seats. "at" is where the seat sits: degrees round the half circle
// (0 is far right, 180 far left) and distance from the stage (0 to 1).
// These are example colleges and majors until the first cohort is chosen.
// "named" seats are the ones whose labels are drawn when labels are set to always show.
const SEATS = [
  { college: "Middlebury", major: "Philosophy", at: [29, 0.5], named: true },
  { college: "Williams", major: "Political Science", at: [77, 0.985], named: true },
  { college: "Wooster", major: "English", at: [127, 0.86], named: true },
  { college: "Swarthmore", major: "Economics", at: [103, 0.27], named: true },
  { college: "Pomona", major: "Media Studies", at: [152, 0.6], named: true },
  { college: "Your college", major: "Film Studies", at: [52, 0.84] },
  { college: "Your college", major: "History", at: [17, 0.93] },
  { college: "Your college", major: "Classics", at: [163, 0.95] },
  { college: "Your college", major: "Sociology", at: [78, 0.56] },
  { college: "Your college", major: "Religion", at: [126, 0.42] },
];

{
  const W = 1000, CX = 500, CY = 506, SUN = 104, R_IN = 138, R_OUT = 492, DOT = 3.25;
  // Seating tiers from the stage outward: blocks, inner and outer radius, rows, aisle width in degrees.
  const TIERS = [
    { blocks: 6, r0: 138, r1: 190, rows: 5, aisle: 8 },
    { blocks: 7, r0: 212, r1: 278, rows: 6, aisle: 6 },
    { blocks: 8, r0: 300, r1: 380, rows: 7, aisle: 5 },
    { blocks: 9, r0: 404, r1: 492, rows: 8, aisle: 4.6 },
  ];
  const rad = (d) => (d * Math.PI) / 180;

  const edgeOf = (t) => (Math.asin(10 / t.r0) * 180) / Math.PI; // keeps the end blocks off the ground line
  const spanOf = (t) => (180 - 2 * edgeOf(t) - (t.blocks - 1) * t.aisle) / t.blocks;
  // Seats across one block of a tier, for a given spacing between neighbours.
  const colsFor = (t, spacing) => Math.max(3, Math.floor((rad(spanOf(t)) * t.r0) / spacing) + 1);

  // Which blocks of a tier are one seat wider or narrower than the rest: the middle ones first, in mirrored pairs.
  function pickBlocks(blocks, n) {
    const order = [];
    const mid = (blocks - 1) / 2;
    for (let i = 0; i < blocks; i++) order.push(i);
    order.sort((a, b) => Math.abs(a - mid) - Math.abs(b - mid) || a - b);
    return order.slice(0, n);
  }

  // The fewest blocks to widen (+) or narrow (-) by one seat, per tier, so the count comes out exact.
  // A change that isn't mirrored left to right costs a little more.
  function trim(spare) {
    let best = null, cost = Infinity;
    const rows = TIERS.map((t) => t.rows);
    for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) for (let c = -2; c <= 2; c++) for (let d = -2; d <= 2; d++) {
      const fix = [a, b, c, d];
      if (fix.reduce((sum, n, i) => sum + n * rows[i], 0) !== -spare) continue;
      const price = fix.reduce((sum, n, i) => sum + Math.abs(n) + ((Math.abs(n) + TIERS[i].blocks) % 2 ? 0 : 0.5), 0);
      if (price < cost) { cost = price; best = fix; }
    }
    return best;
  }

  // Exactly `total` seats in full rows. Every block keeps straight edges: a block that is one seat
  // wider or narrower than its neighbours just spaces its seats a hair differently.
  function layout(total) {
    for (let s = 14; s >= 6; s -= 0.02) {
      const cols = TIERS.map((t) => colsFor(t, s));
      const count = TIERS.reduce((sum, t, i) => sum + t.blocks * t.rows * cols[i], 0);
      if (Math.abs(count - total) > 40) continue;
      const fix = trim(count - total);
      if (!fix) continue;
      const dots = [];
      TIERS.forEach((t, ti) => {
        const edge = edgeOf(t), span = spanOf(t);
        const odd = pickBlocks(t.blocks, Math.abs(fix[ti]));
        for (let b = 0; b < t.blocks; b++) {
          const n = cols[ti] + (odd.includes(b) ? Math.sign(fix[ti]) : 0);
          const a0 = edge + b * (span + t.aisle);
          for (let r = 0; r < t.rows; r++) {
            const radius = t.r0 + (r * (t.r1 - t.r0)) / (t.rows - 1);
            for (let c = 0; c < n; c++) {
              const a = rad(a0 + (c * span) / (n - 1));
              dots.push({ x: CX + radius * Math.cos(a), y: CY - radius * Math.sin(a), tier: ti, row: r });
            }
          }
        }
      });
      return dots;
    }
    throw new Error("amphitheater: no layout seats exactly " + total);
  }

  const NS = "http://www.w3.org/2000/svg";
  const el = (name, attrs, parent) => {
    const n = document.createElementNS(NS, name);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  };

  function draw(house, tip) {
    const dots = layout(PEOPLE + SEATS.length);
    // give each red seat the nearest free dot to where it was asked for
    const seats = SEATS.map((s) => {
      const a = rad(s.at[0]), r = R_IN + s.at[1] * (R_OUT - R_IN);
      const tx = CX + r * Math.cos(a), ty = CY - r * Math.sin(a);
      let best = null, bd = Infinity;
      for (const d of dots) {
        if (d.fellow) continue;
        const q = (d.x - tx) ** 2 + (d.y - ty) ** 2;
        if (q < bd) { bd = q; best = d; }
      }
      best.fellow = true;
      return { ...s, x: best.x, y: best.y };
    });

    const svg = el("svg", { viewBox: `0 0 ${W} 520`, role: "group", "aria-label":
      `An amphitheater. Its ${PEOPLE.toLocaleString("en-US")} dark seats stand for the people working full-time on AI risk. The ${seats.length} red seats are for students in the Praxis Fellowship.` });
    const f = (v) => v.toFixed(1);
    const dotPath = (d) => `M${f(d.x - DOT)} ${f(d.y)}a${DOT} ${DOT} 0 1 0 ${DOT * 2} 0a${DOT} ${DOT} 0 1 0 ${-DOT * 2} 0`;
    const people = dots.filter((d) => !d.fellow);
    // Two paths: the crowd, and the few dots that sit under a drawn label (hidden while labels show).
    const crowd = el("path", { class: "crowd", d: people.map(dotPath).join(""), "aria-hidden": "true" }, svg);
    const under = el("path", { class: "crowd under", d: "", "aria-hidden": "true" }, svg);
    el("path", { class: "sun-shade", "aria-hidden": "true", d: `M${CX + 22 - SUN} ${CY}a${SUN} ${SUN} 0 0 1 ${SUN * 2} 0z` }, svg);
    el("path", { class: "sun", "aria-hidden": "true", d: `M${CX - SUN} ${CY}a${SUN} ${SUN} 0 0 1 ${SUN * 2} 0z` }, svg);
    el("rect", { class: "ground", "aria-hidden": "true", x: 0, y: CY, width: W, height: 11 }, svg);

    // Labels drawn beside the seats, for the "always showing" choice.
    const labels = el("g", { class: "labels", "aria-hidden": "true" }, svg);
    const seatEls = seats.map((s, i) => {
      const g = el("g", { class: "seat", tabindex: "0", role: "button", "aria-label": `${s.college}, ${s.major}. An example of a Praxis fellow's seat.` }, svg);
      el("circle", { class: "hit", cx: f(s.x), cy: f(s.y), r: 20 }, g);
      el("circle", { class: "ring", cx: f(s.x), cy: f(s.y), r: 14 }, g);
      el("circle", { class: "core", cx: f(s.x), cy: f(s.y), r: 6.5 }, g);
      if (s.named) {
        const right = s.x < W * 0.62;
        s.text = el("text", { x: f(s.x + (right ? 15 : -15)), y: f(s.y + 7.5), "text-anchor": right ? "start" : "end" }, labels);
        const who = el("tspan", { class: "who" }, s.text); who.textContent = s.college;
        const what = el("tspan", { dx: 8 }, s.text); what.textContent = s.major;
      }
      g.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") show(i); });
      g.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") hide(); });
      g.addEventListener("focus", () => show(i));
      g.addEventListener("blur", () => hide());
      g.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pinned = i; show(i); }
      });
      return g;
    });
    house.replaceChildren(svg);

    // Clear the dots from under each drawn label, as the brochure does. Needs the labels on screen to measure them.
    const drawnLabels = () => getComputedStyle(labels).display !== "none";
    const clearUnderLabels = () => {
      if (!drawnLabels()) return;
      const boxes = [];
      for (const s of seats) {
        if (!s.text) continue;
        try { const b = s.text.getBBox(); if (b.width) boxes.push(b); } catch (_) {}
      }
      if (!boxes.length) return;
      const pad = DOT + 3;
      const covered = (d) => boxes.some((b) => d.x > b.x - pad && d.x < b.x + b.width + pad && d.y > b.y - pad + 3 && d.y < b.y + b.height + pad - 3);
      crowd.setAttribute("d", people.filter((d) => !covered(d)).map(dotPath).join(""));
      under.setAttribute("d", people.filter(covered).map(dotPath).join(""));
    };

    // The hover label.
    let shown = -1, pinned = 0;
    function place(i) {
      const s = seats[i], box = svg.getBoundingClientRect(), fig = house.parentElement.getBoundingClientRect();
      const k = box.width / W, x = box.left - fig.left + s.x * k, y = box.top - fig.top + s.y * k;
      const w = tip.offsetWidth, h = tip.offsetHeight, gap = Math.max(9, 12 * k);
      let left = x + gap;
      if (left + w > fig.width) left = x - gap - w;       // no room on the right
      if (left < 0) left = Math.max(0, Math.min(fig.width - w, x - w / 2)); // tiny screens: centre it
      let top = y - h / 2;
      if (left < x && left + w > x) top = y - h - gap;      // centred labels sit above the seat
      tip.style.transform = `translate(${Math.round(left)}px, ${Math.round(top)}px)`;
    }
    function show(i) {
      seatEls.forEach((g, n) => g.classList.toggle("on", n === i));
      shown = i;
      const s = seats[i];
      if (s.text && drawnLabels()) { tip.hidden = true; return; } // its label is already drawn beside it
      const b = document.createElement("b"); b.textContent = s.college;
      tip.replaceChildren(b, document.createTextNode(s.major));
      tip.hidden = false;
      place(i);
    }
    function hide() {
      if (pinned >= 0) return show(pinned);
      seatEls.forEach((g) => g.classList.remove("on"));
      shown = -1; tip.hidden = true;
    }
    // A tap or click anywhere in the drawing picks the nearest red seat, so small screens work.
    svg.addEventListener("click", (e) => {
      const box = svg.getBoundingClientRect(), k = W / box.width;
      const px = (e.clientX - box.left) * k, py = (e.clientY - box.top) * k;
      let best = -1, bd = 80 ** 2;
      seats.forEach((s, i) => { const q = (s.x - px) ** 2 + (s.y - py) ** 2; if (q < bd) { bd = q; best = i; } });
      pinned = best;
      if (best >= 0) show(best); else hide();
    });
    document.addEventListener("click", (e) => { if (!svg.contains(e.target)) { pinned = -1; hide(); } });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") { pinned = -1; hide(); } });
    const again = () => { clearUnderLabels(); if (shown >= 0) show(shown); };
    if ("ResizeObserver" in window) new ResizeObserver(again).observe(house);
    document.addEventListener("lookchange", again);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(again);
    show(pinned); // one label open to begin with, as a hint
  }

  const house = document.querySelector("[data-house]");
  const tip = document.querySelector("[data-tip]");
  if (house && tip) draw(house, tip);
}
