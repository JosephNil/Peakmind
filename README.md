# Tenter — brand site

Tenter is a small workwear clothing label: one jacket, one trouser, one sweatshirt, cut in
heavy cotton and dyed in real indigo at a four-person workshop in Porto.

This repository holds the brand's two-page site: a homepage and one product page.

## Pages

| File | What it is |
| --- | --- |
| `index.html` | Homepage: hero with a live garment figure, the three pieces, the indigo process, repairs. |
| `product.html` | The Ferry Jacket: dye and size selection, details, measurements, add to bag. |

Both pages share `assets/styles.css` and `assets/app.js`.

## Running it

There is no build step and no dependencies. Open `index.html` in a browser, or serve the
folder if you want the bag to persist cleanly between pages:

```sh
python3 -m http.server 8000
# then visit http://localhost:8000
```

`file://` works too; the bag falls back gracefully when storage is unavailable.

## How it is built

- **No framework, no bundler.** Plain HTML, one stylesheet, one script. Nothing to install,
  nothing to go stale, and it deploys to any static host as-is.
- **Illustrations are inline SVG**, drawn in `currentColor`. Selecting a dye changes one CSS
  colour and the jacket repaints; there are no image assets to ship or keep in sync.
- **The bag persists** in `localStorage` under `tenter.bag.v1`, so a piece added on the
  product page is still there after a move back to the homepage.

## Design notes

- **Palette:** bone cloth `#e9e3d5`, indigo-vat `#1b2a44`, marigold `#d9a227`.
- **Type:** Bricolage Grotesque for headings and interface labels, Newsreader for body copy.
- **Structure:** hairline rules and open layout rather than cards and shadows, because the
  subject is flat cloth, not software.

## Not included

Checkout, payment, inventory and email are not wired up. The checkout button is disabled by
design; this is a demonstration shop, not a live one.
