# Russell Thompson

[Personal portfolio](https://russellthompson.pages.dev/) for the AI Enablement Lead in Health, Disability and Aging Services since 2 November 2026, previously Chief Engineer & Automation Lead for Defence’s Centralised Processing program.

## Run locally

Serve the root of this repository with any static server. For example, run `python3 -m http.server 8080` and visit [localhost](http://localhost:8080/). The optional portrait mode reads pixels from an image on the same origin, so opening a local file directly can disable it.

## Site structure

- `index.html` contains the profile, engineering examples, projects, writing and contact links.
- `portfolio.css` contains the responsive page and article styles. DM Sans and DM Mono are hosted locally with their licences.
- `portfolio.js` manages navigation, the Canberra clock and three interactive examples. The examples run locally with fictional data and never trigger real work. The Engineering Process AI Assistant (#engineering-assistant) uses a deterministic review of source records, not a model or client workflow. Its illustration lives in `assets/evidence.svg`.
- `art.js` draws the animated background and projects points sampled from the portrait. It observes the reduced motion preference and suspends rendering off screen.
- `blog/` holds the articles. The review-time example uses `calculator.js`. No numbers leave the browser.
- `og-image.svg` is the editable social card. The page shares the exported `assets/social.jpg`.

## Deployment

Cloudflare Pages deploys changes on `main` without a build command. Keep existing article links and section IDs stable. Test the eight evidence combinations in the Engineering Process AI Assistant, both MegaMind endings, all Change Review Lab cases, mobile navigation, reduced motion and calculator reset before deploying.

[LinkedIn](https://www.linkedin.com/in/russell-thompson89) · [X](https://x.com/platformpilot89) · [AI After Hours](https://platformpilot.blogspot.com/) · [MegaMind](https://github.com/onekiller89/MegaMind)
