// Site settings. Change these three lines; every Apply button follows them.
const APPLY_URL = "";                                  // the application form link, once it exists
const OPENS = new Date("2027-01-18T00:00:00-05:00");   // applications open (Eastern)
const CLOSES = new Date("2027-02-07T23:59:59-05:00");  // applications close (Eastern)

{
  const now = new Date();
  let label, short, href = null; // "short" is the wording for the small button in the top bar
  if (now < OPENS) { label = "Applications open January 18"; short = "Opens Jan 18"; }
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
    s.textContent = now < OPENS ? "Applications open January 18, 2027"
      : now <= CLOSES ? "Applications close February 7, 11:59 pm Eastern"
      : "Applications for 2027 are closed. Email us to hear about the next round.";
  }
  const y = document.getElementById("year");
  if (y) y.textContent = String(now.getFullYear());
}
