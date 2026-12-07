import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const file = new URL('../../../site/share/panel.css', import.meta.url);
const css = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const widths = [320, 399, 400, 719, 720, 1600];

function active(query, width, reduced) {
  if (/prefers-reduced-motion\s*:\s*reduce/.test(query)) return reduced;
  const maximum = /^@media\s*\(\s*max-width\s*:\s*([\d.]+)(em|px)\s*\)$/.exec(query);
  return Boolean(maximum) && width <= Number(maximum[1]) * (maximum[2] === 'em' ? 16 : 1);
}

// Combine the panel's base rules with the size and motion queries that match the test viewport.
function styleAt(width, reduced = false) {
  const styles = new Map();
  const parents = [];
  for (const [, text, brace] of css.matchAll(/([^{}]*)([{}])/g)) {
    if (brace === '{') {
      parents.push(text.trim());
      continue;
    }
    const head = parents.pop();
    if (!head.startsWith('.') || !parents.every(parent => active(parent, width, reduced))) continue;
    for (const selector of head.split(',').map(s => s.trim().replace(/\s+/g, ' '))) {
      if (!styles.has(selector)) styles.set(selector, {});
      for (const [, prop, value] of text.matchAll(/(?:^|;)\s*([\w-]+)\s*:\s*([^;]+)/g)) {
        styles.get(selector)[prop] = value.trim().replace(/\s+/g, ' ');
      }
    }
  }
  return (...selectors) => Object.assign({}, ...selectors.map(selector => styles.get(selector)));
}

const em = value => {
  assert.match(value, /^(?:\d*\.)?\d+em$/);
  return Number.parseFloat(value);
};

test('kind and size lenses align with every equal-width slot, including under reduced motion', () => {
  const widthFormula = /^calc\(\(([\d.]+)%\s*-\s*([\d.]+)em\)\s*\/\s*var\(--scp-n(?:,\s*\d+)?\)\)$/;
  const movement = /^translateX\(calc\(var\(--scp-k(?:,\s*\d+)?\)\s*\*\s*([\d.]+)%\)\)$/;
  for (const width of widths) {
    for (const reduced of [false, true]) {
      const style = styleAt(width, reduced);
      for (const group of ['.scp-kinds', '.scp-sizes']) {
        const capsule = style(group);
        const lens = style(group + '::before');
        const size = widthFormula.exec(lens.width);
        const step = movement.exec(lens.transform);
        assert.ok(size && step, group + ' sizes and moves the lens using the slot count and selected index');
        assert.equal(capsule['grid-auto-columns'], 'minmax(0, 1fr)');
        const counts = group === '.scp-kinds' ? [1, 2, 3, 4] : [Number(capsule['--scp-n'])];
        if (group === '.scp-sizes') assert.deepEqual(counts, [2]);
        const padding = em(capsule.padding) * 16;
        assert.equal(em(lens.top) * 16, padding);
        assert.equal(em(lens.bottom) * 16, padding);
        for (const n of counts) {
          for (const box of [173, 281.5]) {
            const track = (box - 2 * padding) / n;
            const lensWidth = (box * Number(size[1]) / 100 - 16 * Number(size[2])) / n;
            assert.equal(lensWidth, track);
            for (let k = 0; k < n; k++) {
              const left = 16 * em(lens.left) + k * lensWidth * Number(step[1]) / 100;
              assert.ok(Math.abs(left - (padding + k * track)) < 0.00001);
            }
          }
        }
      }
    }
  }
});

test('kind pills, size pills and actions keep their hit areas through both phone breakpoints', () => {
  for (const width of widths) {
    const style = styleAt(width);
    const base = Number.parseFloat(style('.scp')['font-size']);
    for (const name of ['.scp-kind', '.scp-size']) {
      const button = style(name);
      const fontSize = /([\d.]+)em\//.exec(button.font);
      assert.ok(fontSize);
      const font = Number(fontSize[1]) * base;
      assert.ok(Math.abs(font - 13) < .01);
      assert.ok(em(button['min-height']) * font >= 43.99);
      const side = em(button.padding.split(' ')[1]) * font;
      const expected = width < 400 && name === '.scp-kind' ? 4 : width < 720 ? 12 : 16;
      assert.ok(Math.abs(side - expected) < .01, name + ' at ' + width);
    }
    const close = style('.scp-x');
    assert.ok(em(close.width) * base >= 44 && em(close.height) * base >= 44);
    assert.ok(em(style('.scp-act')['min-height']) * base >= 48);
    assert.equal(style('.scp-kinds')['justify-self'], width < 400 ? 'stretch' : 'start');
    assert.equal(style('.scp-sizes')['justify-self'], 'start');
  }
});

test('the close button changes rows independently of the phone action layout and square preview', () => {
  for (const width of widths) {
    const style = styleAt(width);
    const rows = [...style('.scp-sheet')['grid-template-areas'].matchAll(/"([^"]+)"/g)].map(m => m[1].split(' '));
    const rowOf = area => rows.findIndex(cells => cells.includes(style('.' + area)['grid-area']));
    const narrow = width < 400;
    assert.equal(rowOf('scp-x'), 0);
    assert.equal(rowOf('scp-kinds'), narrow ? 1 : 0);
    assert.equal(rowOf('scp-sizes'), narrow ? 3 : 2);
    assert.equal(rowOf('scp-said'), rowOf('scp-sizes'));
    assert.equal(rowOf('scp-acts'), rows.length - 1);
    assert.equal(style('.scp-acts')['grid-template-columns'], 'repeat(' + (width < 720 ? 2 : 3) + ', minmax(0, 1fr))');
    if (width < 720) assert.equal(style('.scp-post')['grid-column'], '1 / -1');
    const preview = style('.scp-pic', '.scp[data-size="square"] .scp-pic');
    assert.equal(em(preview['max-width']) * 16, width < 720 ? 320 : 384);
    assert.equal(preview.margin, '0 auto');
  }
});
