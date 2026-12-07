import assert from 'node:assert/strict';
import test from 'node:test';
import { drawWide } from '../../../site/share/wide.js';
import { card } from '../../public/cards.mjs';
import { readSvg } from '../../public/svg.mjs';

function scoreParts(input, kindIds) {
  const children = readSvg(drawWide(input)).filter((node) => node.depth === 1);
  const parts = children.slice(children.findIndex((node) => node.attrs.id === 'sc-ring-halo'));
  const ids = ['sc-ring-halo', 'sc-ring', 'sc-arc', ...kindIds, 'sc-who-ring', 'sc-who-picture', 'sc-who'];
  assert.deepEqual(parts.map((node) => node.attrs.id), ids);
  return Object.fromEntries(parts.map((node) => [node.attrs.id, node]));
}

const payoutIds = ['sc-grade', 'sc-caption', 'sc-kicker', 'sc-title', 'sc-ubai'];
const rankIds = ['sc-place', 'sc-caption', 'sc-kicker', 'sc-board', 'sc-board-2'];

test('6.4: every payout grade from 90 through 100 sets the corresponding arc and digit layout for both roles', () => {
  const input = card('ada-payout');
  for (const kicker of ['BUILT IN THE FACTORY', 'CHECKED IN THE FACTORY']) {
    input.kicker = kicker;
    for (let grade = 90; grade <= 100; grade += 1) {
      input.grade = grade;
      const parts = scoreParts(input, payoutIds);
      const arc = parts['sc-arc'];
      assert.equal(arc.tag, 'circle');
      assert.deepEqual(arc.attrs, {
        id: 'sc-arc', cx: '300', cy: '339', r: '150', fill: 'none', stroke: 'url(#sc-ice)', 'stroke-width': '20',
        'stroke-linecap': 'round', pathLength: '100', 'stroke-dasharray': `${grade} 100`,
        transform: 'rotate(-90 300 339)',
      });
      const number = parts['sc-grade'];
      assert.equal(number.words, String(grade));
      assert.deepEqual([number.attrs.x, number.attrs.y, number.attrs['font-size'], number.attrs['text-anchor']],
        ['300', grade === 100 ? '371' : '378', grade === 100 ? '88' : '112', 'middle']);
      assert.equal(parts['sc-caption'].words, 'GRADE');
      assert.equal(parts['sc-kicker'].words, kicker);
      assert.equal(parts['sc-ubai'].words, input.ubai);
    }
  }
});

test('G10, G11, 6.4: full-width and cut titles fit their original letters in the 580-unit box', () => {
  const input = card('ada-payout');
  const narrow = 'i'.repeat(29);
  for (const [title, expectedText, size] of [
    ['W', 'W', '60'],
    ['W'.repeat(32), 'W'.repeat(32), '13'],
    ['i'.repeat(32), 'i'.repeat(32), '59'],
    ['i'.repeat(31) + '…', 'i'.repeat(31) + '…', '56'],
    [narrow + 'R&D', narrow + 'R&amp;D', '50'],
  ]) {
    input.title = title;
    const text = scoreParts(input, payoutIds)['sc-title'];
    assert.deepEqual([text.tag, text.words, text.attrs.x, text.attrs.y, text.attrs['font-size']],
      ['text', expectedText, '540', '292', size], title);
    assert.equal(text.attrs['font-family'], 'Unbounded, sans-serif');
    assert.equal(text.attrs['font-weight'], '600');
  }
});

for (const board of ['Factory', 'HANS Society']) {
  test(`6.5: places 1 through 100 on the ${board} leaderboard preserve the full ring and both board lines`, () => {
    const input = card('ada-rank');
    input.board = board;
    for (let place = 1; place <= 100; place += 1) {
      input.place = place;
      input.kicker = place <= 3 ? 'TOP 3' : place <= 10 ? 'TOP 10' : 'TOP 100';
      const parts = scoreParts(input, rankIds);
      const number = parts['sc-place'];
      const sizeAndY = place <= 9 ? ['160', '379'] : place <= 99 ? ['128', '367'] : ['100', '357'];
      assert.deepEqual([number.attrs['font-size'], number.attrs.y], sizeAndY, `place ${place}`);
      assert.deepEqual([number.words, number.attrs.x, number.attrs['text-anchor']], [String(place), '300', 'middle']);
      assert.equal(parts['sc-arc'].attrs['stroke-dasharray'], '100 100');
      assert.equal(parts['sc-ring-halo'].attrs.opacity, place > 3 ? '0.7' : undefined);
      assert.equal(parts['sc-caption'].words, 'PLACE');
      assert.equal(parts['sc-kicker'].words, input.kicker);
      for (const [id, words, y] of [['sc-board', board, '292'], ['sc-board-2', 'leaderboard', '364']]) {
        const line = parts[id];
        assert.deepEqual([line.tag, line.words, line.attrs.x, line.attrs.y, line.attrs['font-size']],
          ['text', words, '540', y, '60']);
      }
      assert.equal(parts['sc-who'].words, input.handle);
    }
  });
}
