# Tab gets stuck on Close when two share panels are open

Kind: bug
Severity: medium
Rule: SPEC.md P4 and P13. Each mount has its own panel. A forward Tab from Close to the first kind is left to the browser.
Target: SC-5
Test: tests/attack/SC-5/SC-A5-2.test.mjs

Open Ada's panel, then open Otto's panel using a second controller on the same document. Otto's Close button receives focus. Pressing Tab should advance to Passport. Each controller handles the key on the document. The first moves focus to Ada's Close button, and the second moves it back to Otto's Close button. Both prevent the default action. Repeated Tab presses leave the keyboard user on Close.

The stock gallery uses one controller. This affects pages that open two controllers on the same document. The test uses the supplied stand-in page and checks whether the browser would be allowed to advance focus.

In a desktop Chromium check with two gallery controllers open, three successive native Tab keypresses were prevented.
Focus remained on the second dialog’s Close button after each press.
