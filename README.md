# LAG AI Network website

The public website for lagai-network.org: a static site with no build step. Its look follows the Praxis Fellowship brochure.

- `index.html` the Network (home) page, `praxis/index.html` everything about the Praxis Fellowship (served at /praxis/), `privacy.html`, `404.html`
- `styles.css` all styling. The colors and typefaces are the variables at the top.
- `site.js` Apply button dates and form link (edit the three lines at the top)
- `amphitheater.js` draws the home cover: exactly one dark dot per person (2,000) plus the red fellowship seats. The head count and the seat labels are the two things at the top of the file.
- `look.js` turns on draft mode everywhere except lagai-network.org: the yellow "needs confirming" highlights, anything marked `hold` (shown only in draft), and a chooser for colors, cover layout, tagline and seat labels. In draft mode it also points folder links (`praxis/`) at the page inside, because previews can't open a folder. The live site shows none of that. Once the choices are made, set the `data-*` attributes on `<html>` in each page.
- `fonts/` the four typefaces, hosted here so the site makes no requests to other companies.
- `CNAME` and `.nojekyll` are for GitHub Pages: the custom domain, and "serve the files as they are".

The wording of the Network page follows the "What is the LAG AI Network?" overview document.

Nothing private belongs in this repository.
