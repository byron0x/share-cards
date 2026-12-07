import assert from 'node:assert/strict';
import test from 'node:test';
import { units } from '../../../site/share/fit.js';
import { drawWide } from '../../../site/share/wide.js';
import { art, card } from '../../public/cards.mjs';
import { readSvg } from '../../public/svg.mjs';

const badge = (id, tier, label) => ({ id, tier, label, picture: art('badges/' + id) });
const find = (nodes, id) => nodes.find(node => node.attrs.id === id);

function children(nodes, id) {
  const index = nodes.findIndex(node => node.attrs.id === id);
  assert.ok(index >= 0, id);
  const depth = nodes[index].depth;
  const children = [];
  for (let i = index + 1; i < nodes.length && nodes[i].depth > depth; i++) {
    if (nodes[i].depth === depth + 1) children.push(nodes[i]);
  }
  return children;
}

test('wide passport chip artwork and words follow every level and residency combination', () => {
  const residencies = [
    ['Visitor', 'visitor', 150], ['Temp Resident', 'temp', 238], ['Permanent Resident', 'permanent', 298],
    ['Citizen', 'citizen', 156], ['Founder', 'founder', 170],
  ];
  for (const [residency, icon, width] of residencies) {
    for (let level = 0; level <= 3; level++) {
      const passport = {
        ...card('ada-passport'), level: 'Level ' + level, levelIcon: art('levels/level-' + level),
        residency, residencyIcon: art('residency/' + icon),
      };
      const nodes = readSvg(drawWide(passport));
      for (const [name, x, w] of [['level', 514, 156], ['residency', 686, width]]) {
        const chip = find(nodes, 'sc-' + name + '-chip').attrs;
        const image = find(nodes, 'sc-' + name + '-icon').attrs;
        const text = find(nodes, 'sc-' + name + '-words');
        assert.deepEqual([chip.x, chip.y, chip.width, chip.height], [String(x), '312', String(w), '56']);
        assert.deepEqual([image.x, image.y, image.width, image.height], [String(x + 16), '324', '32', '32']);
        assert.equal(image.href, passport[name + 'Icon']);
        assert.deepEqual([text.attrs.x, text.attrs.y, text.words], [String(x + 58), '348', passport[name]]);
      }
    }
  }
});

test('wide two- and three-badge rows keep their slot order when a badge has no tier', () => {
  const badges = [
    badge('pioneer', 0, 'Pioneer'), badge('builder', 2, 'Builder II'), badge('guardian', 3, 'Guardian III'),
  ];
  for (const count of [2, 3]) {
    const passport = { ...card('ada-passport'), badges: badges.slice(0, count), more: 0 };
    const nodes = readSvg(drawWide(passport));
    const ids = ['sc-badge-1', 'sc-badge-2', 'sc-pips-2', 'sc-badge-3', 'sc-pips-3'];
    assert.deepEqual(children(nodes, 'sc-badges').map(node => node.attrs.id), ids.slice(0, count === 2 ? 3 : 5));
    for (let i = 0; i < count; i++) {
      const image = find(nodes, 'sc-badge-' + (i + 1)).attrs;
      assert.deepEqual([image.x, image.y, image.href], [String(514 + i * 128), '400', badges[i].picture]);
    }
    const centers = [[], [684.5, 699.5], [805, 820, 835]];
    for (let i = 1; i < count; i++) {
      const pips = children(nodes, 'sc-pips-' + (i + 1));
      assert.deepEqual(pips.map(node => node.attrs), centers[i].map(cx => ({ cx: String(cx), cy: '518', r: '5' })));
    }
  }
});

test('the overflow badge count uses the same fourth-slot position from one to nine additional badges', () => {
  const passport = card('ada-passport');
  for (let more = 1; more <= 9; more++) {
    const nodes = readSvg(drawWide({ ...passport, more }));
    const row = children(nodes, 'sc-badges');
    const chip = row.at(-2).attrs;
    const label = row.at(-1);
    assert.deepEqual([chip.id, chip.x, chip.y, chip.width, chip.height], ['sc-more-chip', '898', '425', '76', '50']);
    const { id, x, y } = label.attrs;
    assert.deepEqual([id, x, y, label.words], ['sc-more', '936', '458', '+' + more]);
  }
});

test('wide single-badge art keeps its image, tier markers and fitted label together at every tier', () => {
  const badges = [
    badge('all-rounder', 0, 'All-rounder'), badge('hub-voice', 1, 'Hub voice I'),
    badge('society-top-3', 2, 'Society top 3 II'), badge('factory-top-3', 3, 'Factory top 3 III'),
  ];
  const centers = [[], [300], [289, 311], [278, 300, 322]];
  for (const b of badges) {
    const nodes = readSvg(drawWide({ ...card('ada-badge'), badge: b }));
    const image = find(nodes, 'sc-badge').attrs;
    assert.deepEqual([image.x, image.y, image.width, image.height], ['110', '140', '380', '380']);
    assert.equal(image.href, b.picture);
    const label = find(nodes, 'sc-label');
    assert.deepEqual([label.attrs.x, label.attrs.y, label.words], ['560', '300', b.label]);
    const size = Number(label.attrs['font-size']);
    const width = units(b.label);
    assert.ok(Number.isInteger(size) && size > 0 && size <= 64 && size * width <= 560000);
    assert.ok(size === 64 || (size + 1) * width > 560000);
    if (b.tier === 0) assert.equal(find(nodes, 'sc-pips'), undefined);
    else {
      const pips = children(nodes, 'sc-pips');
      const expected = centers[b.tier].map(cx => ({ cx: String(cx), cy: '548', r: '6' }));
      assert.deepEqual(pips.map(node => node.attrs), expected);
    }
  }
});
