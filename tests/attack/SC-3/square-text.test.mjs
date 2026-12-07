import assert from 'node:assert/strict';
import test from 'node:test';
import { drawSquare } from '../../../site/share/square.js';
import { card, FONTS } from '../../public/cards.mjs';
import { readSvg } from '../../public/svg.mjs';

function drawing(input) {
  const nodes = readSvg(drawSquare(input));
  const parts = Object.fromEntries(nodes.filter((node) => node.attrs.id).map((node) => [node.attrs.id, node]));
  return { nodes, parts };
}

function centeredText(node, words, y, size) {
  assert.equal(node.tag, 'text');
  assert.equal(node.words, words);
  assert.deepEqual([node.attrs.x, node.attrs.y, node.attrs['text-anchor'], node.attrs['font-size']],
    ['540', String(y), 'middle', String(size)], words);
}

test('6.6: portrait, clip and handle move together for the widest three- and twenty-letter member names', () => {
  for (const [kind, top] of [['badge', 892], ['payout', 876], ['rank', 876]]) {
    const input = card(`ada-${kind}`);
    // L1 widths: @ is 1039, m is 1196 and i is 305 thousandths of an em.
    for (const [handle, size, left, baseline] of [
      ['@mmm', 32, 426, top + 44], ['@' + 'm'.repeat(20), 24, 200, top + 41], ['@' + 'i'.repeat(20), 32, 386, top + 44],
    ]) {
      input.handle = handle;
      const { nodes, parts } = drawing(input);
      const image = parts['sc-who-picture'].attrs;
      assert.deepEqual([image.x, image.y, image.width, image.height, image.href, image['clip-path']],
        [String(left), String(top), '64', '64', input.picture, 'url(#sc-who-clip)']);
      const ring = parts['sc-who-ring'].attrs;
      assert.deepEqual([ring.cx, ring.cy, ring.r], [String(left + 32), String(top + 32), '35']);
      const clip = parts['sc-who-clip'];
      const circle = nodes[nodes.indexOf(clip) + 1];
      assert.equal(circle.tag, 'circle');
      assert.equal(circle.depth, clip.depth + 1);
      assert.deepEqual(circle.attrs, { cx: ring.cx, cy: ring.cy, r: '32' });
      const who = parts['sc-who'];
      assert.deepEqual([who.words, who.attrs.x, who.attrs.y, who.attrs['font-size']],
        [handle, String(left + 80), String(baseline), String(size)]);
    }
  }
});

test('6.4: each payout grade sets the square arc and its digit baseline while leaving the amount centered', () => {
  const input = card('ada-payout');
  input.ubai = '1,000,000 UBAI';
  for (let grade = 90; grade <= 100; grade += 1) {
    input.grade = grade;
    const { parts } = drawing(input);
    const arc = parts['sc-arc'].attrs;
    assert.deepEqual([arc.cx, arc.cy, arc.r, arc['stroke-width'], arc.transform],
      ['540', '400', '190', '24', 'rotate(-90 540 400)']);
    assert.deepEqual([arc.pathLength, arc['stroke-dasharray']], ['100', `${grade} 100`]);
    centeredText(parts['sc-grade'], String(grade), grade === 100 ? 440 : 450, grade === 100 ? 112 : 140);
    centeredText(parts['sc-caption'], 'GRADE', 512, 20);
    centeredText(parts['sc-ubai'], input.ubai, 836, 52);
  }
});

test('G5, G10, G11, 6.4: full and cut payout titles use the square text box for every font combination', () => {
  const input = card('ada-payout');
  const fonts = [[null, null], [FONTS.display, null], [null, FONTS.body], [FONTS.display, FONTS.body]];
  for (const [display, body] of fonts) {
    input.fonts = { display, body };
    for (const [title, words, size] of [
      ["Maker's badge", 'Maker&#39;s badge', 64],
      ['W'.repeat(32), 'W'.repeat(32), 20],
      ['W'.repeat(31) + '…', 'W'.repeat(31) + '…', 20],
    ]) {
      input.title = title;
      const { nodes, parts } = drawing(input);
      centeredText(parts['sc-title'], words, 758, size);
      assert.equal(parts['sc-title'].attrs['font-family'], 'Unbounded, sans-serif');
      const styles = nodes.filter((node) => node.tag === 'style');
      assert.equal(styles.length, display || body ? 1 : 0);
      const faces = styles[0]?.words ?? '';
      assert.equal(faces.includes('font-family:"Unbounded"'), display !== null);
      assert.equal(faces.includes('font-family:"Space Grotesk"'), body !== null);
    }
  }
});

test('6.5: every place on both boards uses a full ring, the right halo, and centered board lines', () => {
  const input = card('ada-rank');
  for (const board of ['Factory', 'HANS Society']) {
    input.board = board;
    for (let place = 1; place <= 100; place += 1) {
      input.place = place;
      input.kicker = place <= 3 ? 'TOP 3' : place <= 10 ? 'TOP 10' : 'TOP 100';
      const { parts } = drawing(input);
      const [y, size] = place < 10 ? [450, 200] : place < 100 ? [436, 160] : [423, 124];
      centeredText(parts['sc-place'], String(place), y, size);
      centeredText(parts['sc-kicker'], input.kicker, 680, 20);
      centeredText(parts['sc-board'], board, 758, 64);
      centeredText(parts['sc-board-2'], 'leaderboard', 836, 64);
      const halo = parts['sc-ring-halo'].attrs;
      assert.deepEqual([halo.cx, halo.cy, halo.r, halo.opacity], ['540', '400', '260', place <= 3 ? undefined : '0.7']);
      assert.equal(parts['sc-arc'].attrs['stroke-dasharray'], '100 100');
    }
  }
});
