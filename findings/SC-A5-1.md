# Opening another card hides the active PNG download's busy indicator

Kind: bug
Severity: low
Rule: SPEC.md P7, P11 and D9
Target: SC-5
Test: tests/attack/SC-5/SC-A5-1.test.mjs

Start a PNG export for Ada's passport. Before its image has loaded, open Zed's passport on the same mounted panel.
The replacement Download PNG button has no `aria-busy` attribute. It looks ready, and assistive technology gets
no indication of the pending operation. Pressing it still leaves exactly one export in progress.

The second open rebuilds the button while the panel retains its active download. The completion handler holds the
button from the first open. The visible button should expose the pending state until the export finishes.
