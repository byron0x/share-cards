import assert from 'node:assert/strict';
import test from 'node:test';
import { drawSquare } from '../../../site/share/square.js';
import { art, card } from '../../public/cards.mjs';
import { readSvg } from '../../public/svg.mjs';

const badge = (id, tier, label) => ({ id, tier, label, picture: art('badges/' + id) });
const mixed = [
  badge('guardian', 2, 'Guardian II'), badge('first-task', 0, 'First task'), badge('builder', 3, 'Builder III'),
];
const byId = (nodes, id) => nodes.find(node => node.attrs.id === id);
const passport = (fields = {}) => readSvg(drawSquare({ ...card('ada-passport'), ...fields }));

function children(nodes, id) {
  const index = nodes.findIndex(node => node.attrs.id === id);
  assert.ok(index >= 0, id);
  const depth = nodes[index].depth;
  const result = [];
  for (let i = index + 1; i < nodes.length && nodes[i].depth > depth; i++) {
    if (nodes[i].depth === depth + 1) result.push(nodes[i]);
  }
  return result;
}

test('the level and residency icons and words move with a centered chip pair', () => {
  const cases = [
    ['Visitor', 'visitor', 174], ['Temp Resident', 'temp', 278], ['Permanent Resident', 'permanent', 348],
    ['Citizen', 'citizen', 180], ['Founder', 'founder', 196],
  ];
  for (const [residency, iconName, width] of cases) {
    for (let level = 0; level < 4; level++) {
      const fields = { level: 'Level ' + level, levelIcon: art('levels/level-' + level),
        residency, residencyIcon: art('residency/' + iconName) };
      const nodes = passport(fields);
      const left = byId(nodes, 'sc-level-chip').attrs;
      const right = byId(nodes, 'sc-residency-chip').attrs;
      assert.equal(left.width, '180');
      assert.equal(right.width, String(width));
      assert.equal(Number(right.x) - Number(left.x) - 180, 16);
      assert.equal(Number(left.x) + Number(right.x) + width, 1080);
      for (const [name, box] of [['level', left], ['residency', right]]) {
        const icon = byId(nodes, 'sc-' + name + '-icon').attrs;
        const words = byId(nodes, 'sc-' + name + '-words');
        assert.deepEqual([icon.x, icon.y, icon.width, icon.height], [String(Number(box.x) + 18), '764', '36', '36']);
        assert.equal(icon.href, fields[name + 'Icon']);
        assert.deepEqual([words.attrs.x, words.attrs.y], [String(Number(box.x) + 66), '791']);
        assert.equal(words.words, fields[name]);
      }
    }
  }
});

test('three empty sockets line up with the corresponding filled badge slots', () => {
  const sockets = children(passport({ badges: [], more: 0 }), 'sc-badges');
  const row = children(passport({ badges: mixed, more: 0 }), 'sc-badges');
  assert.deepEqual(row.map(node => node.attrs.id),
    ['sc-badge-1', 'sc-pips-1', 'sc-badge-2', 'sc-badge-3', 'sc-pips-3']);
  const images = row.filter(node => node.tag === 'image');
  assert.equal(sockets.length, 3);
  for (const [i, socket] of sockets.entries()) {
    const image = images[i].attrs;
    assert.equal(socket.tag, 'circle');
    assert.equal(socket.attrs.id, 'sc-socket-' + (i + 1));
    assert.deepEqual([socket.attrs.cx, socket.attrs.cy], [String(Number(image.x) + 48), String(Number(image.y) + 48)]);
    assert.deepEqual([socket.attrs.r, socket.attrs['stroke-dasharray'], socket.attrs['stroke-linecap']],
      ['42', '4 8', 'round']);
    assert.equal(image.href, mixed[i].picture);
  }
});

test('tiers follow their images when an overflow chip moves the full row left by 56', () => {
  for (let more = 0; more <= 9; more++) {
    const nodes = passport({ badges: mixed, more });
    const shift = more ? 56 : 0;
    for (const [index, centers] of [[1, [404, 420]], [3, [652, 668, 684]]]) {
      const pips = children(nodes, 'sc-pips-' + index);
      const expected = centers.map(x => ({ cx: String(x - shift), cy: '962', r: '5' }));
      assert.deepEqual(pips.map(node => node.attrs), expected);
    }
    assert.equal(byId(nodes, 'sc-pips-2'), undefined);
    const moreLabel = byId(nodes, 'sc-more');
    if (more === 0) {
      assert.equal(moreLabel, undefined);
      continue;
    }
    const first = byId(nodes, 'sc-badge-1').attrs;
    const end = byId(nodes, 'sc-more-chip').attrs;
    assert.equal(Number(first.x) + Number(end.x) + Number(end.width), 1080);
    assert.deepEqual([moreLabel.attrs.x, moreLabel.attrs['text-anchor']], ['732', 'middle']);
    assert.equal(moreLabel.words, '+' + more);
  }
});

test('a badge with two tiers places one dot on either side of its label centerline', () => {
  const item = badge('society-top-3', 2, 'Society top 3 II');
  const nodes = readSvg(drawSquare({ ...card('ada-badge'), badge: item }));
  const label = byId(nodes, 'sc-label');
  assert.deepEqual([label.words, label.attrs.x, label.attrs['text-anchor']], [item.label, '540', 'middle']);
  assert.deepEqual(children(nodes, 'sc-pips').map(node => node.attrs),
    [{ cx: '527', cy: '700', r: '7' }, { cx: '553', cy: '700', r: '7' }]);
});
