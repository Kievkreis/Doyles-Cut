# Doyles — Know your cut

Interactive "Know your cut" guide for Doyles Meats, built from the Figma design (Doyle-meet file, Know your cut guides; mobile M / 09 and tablet T / 09 frames).

- Live component: `/` · Developer handoff (code, tokens, states, assets): `/dev.html`
- Four animals (Beef, Pork, Lamb, Poultry), every cut selectable by hover, tap, click or keyboard.
- Product card states: default, hover, pack size selector (poultry), out of stock (toggle in the review bar).
- Layouts: mobile < 768 px, tablet 768–1199 px, desktop 1200 px and up.
- Deep links: `#beef`, `#pork`, `#lamb`, `#poultry`.

## Files

```
index.html                  markup, font link, script tags
assets/css/cut-guide.css    styles (tokens on :root, mobile first)
assets/js/cut-data.js       content, hit-area paths, products (window.ANIMALS)
assets/js/cut-guide.js      behaviour, no dependencies
assets/img/                 WebP used by the page (charts, products)
assets/source/              original PNG exports from Figma
downloads/                  everything in one zip
```

Static site, no build step. Prices and product data are design placeholders. Eight product photos are AI-generated placeholders (see dev.html).
