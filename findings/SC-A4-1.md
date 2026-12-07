# The sample’s confirmation uses the muted text colour

Kind: quality
Severity: low
Rule: SPEC.md D7
Target: SC-4

## Steps

1. Open the local `/site/share/sample.html` in Chromium at 1280 by 860 CSS pixels.
2. Scroll to the square badge sample and look at “Link copied” beside the size selector.
3. Inspect `.scp-said` in that panel. The computed colour is `rgb(179, 196, 226)` (`--hv-muted`), from the
   sample page’s paragraph rule. D7 calls for `--hv-sky`, `rgb(148, 195, 255)`.
4. In the local `/site/` member gallery, open a Share panel and inspect the same element. Its computed colour
   is the specified sky blue. The discrepancy is visible on the hand-written sample.
