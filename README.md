# angelb1tten — websites for your photos 📷

a separate catalog for photo sites, in the same iOS 6 style as the main angelb1tten site.
four lines: **gift**, **photo archive**, **signature gallery** and **camera catalog**.
static site: plain HTML, CSS and JavaScript. no build step, no dependencies.

## files

```
index.html        lock screen + notifications, a dock with the 4 packages, "sites i've made" slideshow
packages.html     "this is for…" switch, all 4 packages with their tiers, add-ons, good to know
portfolio.html    works on wooden shelves (ixus, iphone 4s, nokia n8)
process.html      notes pad with the 7 steps + faq
contact.html      messages-style enquiry form (package, this is for, needed by, budget) via FormSubmit
css/style.css     shared look: status bar, nav bar, tab bar, grouped tables, tier cards, buttons
js/main.js        clock, slideshow, "this is for…" switch, faq, form sending, ?package= preselect
assets/           monitor frame + screenshots
```

## run it locally

open the folder in VS Code → **Live Server** → *Open with Live Server*, or run `npx serve .`

## put it on GitHub + Vercel

```bash
git init
git add .
git commit -m "first version of angelb1tten photo sites"
git branch -M main
git remote add origin https://github.com/<your-username>/<repo-name>.git
git push -u origin main
```

vercel.com → **Add New… → Project** → import the repo → framework **Other**, no build command → **Deploy**.

## contact form (FormSubmit)

enquiries go to angelbitten304@gmail.com. after deploying, send one test enquiry and click
**Activate Form** in the email FormSubmit sends you. (if you already activated it for the main site,
FormSubmit may ask again because this is a new website address.)

## editing tips

- **prices, tiers, faq, add-ons**: everything is plain HTML, so search for the words and change them.
- **"ask about …" buttons** open `contact.html?package=<tier name>`, which preselects that tier in the form.
  if you rename a tier, rename it in the form's package list too.
- **"this is for…" switch**: text and best-fit package for each choice are in the `who-data` JSON at the
  bottom of `packages.html`.
- **adding a new theme/site**: add a shelf in `portfolio.html`, a row in the "themes you can pick" list in `packages.html`,
  and a slide on the home page (an `<img class="slide">` inside `#screen-link` plus an entry in the `slides-data` JSON, same order).
- **new screenshot**: 976 × 598 px, saved in `assets/`.
- **when the promo ends** (after 31 jan 2027): remove the promo notification in `index.html`, the red banner
  at the top of `packages.html`, and the bubble + "first order" row in `contact.html`.
