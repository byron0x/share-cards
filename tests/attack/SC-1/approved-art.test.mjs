import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { safeSvg } from '../../../site/share/safe.js';
import { art, fromReference } from '../../public/cards.mjs';

const drawings = [
  ['ada-badge-wide', ['badges/factory-top-3']],
  ['otto99-passport-wide', ['levels/level-0', 'residency/visitor']],
];

for (const [name, assets] of drawings) {
  test(`G12: ${name} accepts the bundled artwork supplied by the page`, () => {
    let drawing = fromReference(name);
    for (const asset of assets) {
      const placeholder = `href="${art(asset)}"`;
      assert.ok(drawing.includes(placeholder), `expected ${asset} in the reference`);
      const bytes = readFileSync(new URL(`../../../site/art/${asset}.svg`, import.meta.url));
      drawing = drawing.replaceAll(placeholder, `href="data:image/svg+xml;base64,${bytes.toString('base64')}"`);
    }
    assert.equal(safeSvg(drawing), true);
  });
}
