# Kamakura Chokin LP01 Current Preview

Static GitHub Pages preview generated from https://reserve.kamakura-chokin.com/lp01/.

Notes:
- Visible LP elements are intended to remain unchanged.
- Static assets load from https://reserve.kamakura-chokin.com/.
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
