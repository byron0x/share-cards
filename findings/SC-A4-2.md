# Download PNG extends past its button in the 320-pixel sample

Kind: quality
Severity: low
Rule: SPEC.md D8 and D12
Target: SC-4

## Steps

1. Open the local `/site/share/sample.html` in Chromium with a 320 by 640 CSS-pixel viewport at 100% zoom.
   Wait for the sample pictures and fonts to load.
2. Scroll to the square badge sample. Look at the second row of actions. The Download PNG icon reaches across
   the left rim and the last letter runs over the right rim. The two actions still occupy separate columns.
3. Inspect `.scp-down`, its `svg`, and its `span`. The button is 119 pixels wide. The icon starts 2.125 pixels
   before the button; the words end 2.125 pixels past it. The combined content is 123.25 pixels wide.
4. For comparison, open the same card from `/site/` at this width. Its full-width sheet has room for the action.
   The sample’s inset container exposes the problem at the lower bound of D12.
