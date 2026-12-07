# The square rank card’s member row shifts left with the fallback font

Kind: quality
Severity: low
Rule: SPEC.md section 6.6 (member row centred on 540), B5 and E1
Target: SC-3

## Steps

1. Open the local `/site/` gallery in desktop Chromium on macOS at 1320 by 1160 CSS pixels and 100% zoom.
2. Share the bundled member `@a_very_long_name_020`, choose Rank, then Square. Look at the portrait and handle
   under the leaderboard heading. With the embedded display font the row is visually centred beneath it.
3. Use the browser’s request blocking to block the single resource `*unbounded-latin.woff2*`. Disable the browser
   cache and reload the gallery. Its status indicates that the pictures are using a fallback font.
4. Open the same square rank card. The portrait has kept its old position, while the narrower handle ends early.
   The row is noticeably left of the centred leaderboard heading. Restore the font and reload to undo the shift.

On the 1080-pixel picture, the portrait ring starts at x=250. The right end of the handle moves from x=825.1 to
x=723.5. The midpoint of the visible row moves from x=537.5 to x=486.8, about 53 pixels left of the picture centre.
That is roughly 25 pixels left at the 500-pixel preview size. The display font was the only blocked resource.
