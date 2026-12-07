# A valid passport handle crosses the wide panel border with the fallback font

Kind: quality
Severity: low
Rule: SPEC.md E1, B5 and section 6.2 (`sc-name`)
Target: SC-2

## Steps

1. Open the local `/site/` gallery in desktop Chromium on macOS at 1320 by 1160 CSS pixels and 100% zoom.
2. In the gallery console, render the first fixture with a valid 16-underscore username and the supported no-font
   fallback. The snippet uses the gallery modules and its existing example member.

```js
const { members } = await import('/site/data/members.js');
const { fonts, shareOf } = await import('/site/data/pictures.js');
const { cardOf } = await import('/site/share/words.js');
const { drawWide } = await import('/site/share/wide.js');
const bundled = await fonts();
const member = { ...members[0], name: '_'.repeat(16) };
const share = await shareOf(member, { display: null, body: null }, { value: false });
const img = new Image();
const render = () => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(drawWide(cardOf(share, {
  kind: 'passport',
})));
img.src = render();
img.width = 1200;
document.body.replaceChildren(img);
```

3. Look at the right end of the handle. It crosses the glass panel rim and reaches almost to the canvas edge.
   In SVG coordinates the name starts at 514 and reaches 1195.3. Its allotted width ends at 1120 and the panel
   border is at 1160. At a 500-pixel preview width (`img.width = 500`), it crosses the border by about 15 pixels.
4. Run `share.fonts = bundled` and then `img.src = render()`. With the embedded display font, the same handle ends
   at 1119.9, inside its allotted area. Supplying just the body font leaves the overflow visible.
