# Kamakura Chokin LP01 Current Preview

Static GitHub Pages preview generated from https://reserve.kamakura-chokin.com/lp01/.

Notes:
- Visible LP elements are intended to remain unchanged.
- Critical preview CSS and the first-view image are local to this GitHub Pages
  preview so speed changes can be measured. Other LP imagery still loads from
  https://reserve.kamakura-chokin.com/.
- GA/GTM are disabled to avoid analytics pollution.
- Reservation API/form behavior is not production-tested from this preview.

## 24-item markup improvement proof

This preview now includes semantic, accessibility, structured-data, loading, and
preview-safe measurement changes based on the 24-item improvement list.

- Main page: `index.html`
- Evidence page: `improvement-evidence.html`
- Machine-readable evidence: `improvement-evidence.json`

The committed GitHub Pages preview keeps `noindex,nofollow` to avoid search
indexing. For production, remove that preview-only robots meta tag before
shipping.

## Speed optimization proof

This preview also applies the first four speed items from the improvement list:

- Optimized first-view image with AVIF/WebP/JPG responsive sources.
- Lazy-loaded reservation form libraries after CTA click or reservation-section
  approach.
- Moved reservation CSS/JS and slider JS out of the initial load path.
- Changed Google Fonts to non-blocking preload-onload loading.

Latest local Lighthouse check after these changes:

- Preview with `noindex`: Performance 98 / Accessibility 95 / Best Practices
  100 / SEO 66.
- Production-like temporary copy with only `noindex` removed: Performance 98 /
  Accessibility 95 / Best Practices 100 / SEO 100.
