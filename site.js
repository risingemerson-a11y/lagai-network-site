// Site settings. Change these three lines; every Apply button follows them.
const APPLY_URL = "";                                  // the application form link, once it exists
const OPENS = new Date("2027-01-18T00:00:00-05:00");   // applications open (Eastern)
const CLOSES = new Date("2027-02-07T23:59:59-05:00");  // applications close (Eastern)

{
  const now = new Date();
  let label, short, href = null; // "short" is the wording for the small button in the top bar
  if (now < OPENS) { label = "Applications open in January"; short = "Opens in January"; }
  else if (now <= CLOSES && APPLY_URL) { label = "Apply by February 7"; short = "Apply"; href = APPLY_URL; }
  else if (now <= CLOSES) { label = "Applications opening soon"; short = "Opening soon"; }
  else { label = "Applications are closed"; short = "Closed"; }

  for (const b of document.querySelectorAll("[data-apply]")) {
    b.textContent = b.dataset.apply === "short" ? short : label;
    if (href) {
      b.href = href;
      b.removeAttribute("aria-disabled");
      b.target = "_blank";
      b.rel = "noopener";
    } else {
      b.href = document.getElementById("apply") ? "#apply" : "praxis/#apply"; // the dates are on the Praxis page
      b.setAttribute("aria-disabled", "true");
    }
  }
  for (const s of document.querySelectorAll("[data-status]")) {
    s.textContent = now < OPENS ? "Applications open in January 2027"
      : now <= CLOSES ? "Applications close February 7, 11:59 pm Eastern"
      : "Applications for 2027 are closed. Email us to hear about the next round.";
  }
  const y = document.getElementById("year");
  if (y) y.textContent = String(now.getFullYear());
}

// The Programs menu closes on a click elsewhere, on Escape, or after a choice.
for (const d of document.querySelectorAll("details.drop")) {
  document.addEventListener("click", (e) => { if (d.open && !d.contains(e.target)) d.open = false; });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && d.open) { d.open = false; d.querySelector("summary").focus(); } });
  for (const a of d.querySelectorAll("a")) a.addEventListener("click", () => { d.open = false; });
}

// "Share this page": the phone's share sheet where there is one, else copy the link.
for (const b of document.querySelectorAll("[data-share]")) {
  const label = b.textContent;
  b.addEventListener("click", async () => {
    const url = location.origin + location.pathname;
    const title = document.title;
    if (navigator.share) {
      try { await navigator.share({ title, url }); } catch (_) {}
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      b.textContent = "Link copied";
    } catch (_) {
      b.textContent = url;
    }
    setTimeout(() => { b.textContent = label; }, 2500);
  });
}
