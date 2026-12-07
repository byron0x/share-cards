# The opening turn projects the near edge past the picture frame

Kind: quality
Severity: low
Rule: SPEC.md M3
Target: SC-4

## Steps

1. In desktop Chromium at 1280 by 860 CSS pixels, open the local `/site/` gallery. Open Ada’s Share panel,
   select Wide and keep the pointer out of the picture. Use normal motion.
2. Switch picture kind. In the browser’s Animations inspector, pause the picture’s turn at the first keyframe.
   Its near edge extends beyond the right side of the still frame and is clipped there.
3. In the inspector, temporarily disable just `perspective: 60em` on `.scp-pic`. Keep the image’s turn transform,
   including its own `perspective(60em)`, unchanged. The complete near edge now fits inside the frame.

With the 600 by 315 frame, the twice-projected image extends from x=77.5 to 614.9 at turn start, relative to the
frame’s left. With the one 60em projection described by M3 it extends from x=53.8 to 572.1. Both measurements are
at zero elapsed animation time with the same angle, scale and translation. The additional projection changes the
visible turn even though the frame stays stationary.
