import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const css = readFileSync(new URL('../../../site/share/panel.css', import.meta.url), 'utf8');
const HOVER = '@media(hover:hover)';
const REDUCED = '@media(prefers-reduced-motion:reduce)';
const stack = [];
const rules = [];
const keyframes = new Map();
for (const [, content, brace] of css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]*)([{}])/g)) {
  if (brace === '{') {
    stack.push(content.trim());
    continue;
  }
  const selector = stack.pop();
  if (selector.startsWith('@')) continue;
  const decls = new Map();
  for (const [, prop, value] of content.matchAll(/([\w-]+)\s*:\s*([^;]+);?/g)) {
    decls.set(prop, value.trim().replace(/\s+/g, ' '));
  }
  const key = stack.find((parent) => parent.startsWith('@keyframes '));
  if (key) {
    const name = key.split(/\s+/)[1];
    if (!keyframes.has(name)) keyframes.set(name, new Map());
    keyframes.get(name).set(selector, decls);
  } else {
    rules.push({ selectors: selector.split(',').map((s) => s.trim()), media: stack.map((s) => s.replace(/\s/g, '')),
      decls });
  }
}

function style(selector, property, ...media) {
  const matches = rules.filter((rule) => rule.selectors.includes(selector) && rule.decls.has(property)
    && rule.media.every((query) => media.includes(query)));
  return matches.at(-1)?.decls.get(property);
}

function animation(selector) {
  const shorthand = style(selector, 'animation');
  assert.ok(shorthand, selector);
  const name = shorthand.match(/\bscp-[\w-]+\b/)?.[0];
  assert.ok(keyframes.has(name), shorthand);
  assert.doesNotMatch(shorthand, /\b(?:infinite|alternate|reverse|paused)\b/);
  return { name, shorthand, frames: keyframes.get(name) };
}

test('M3, M4, M8: switching each direction restarts both the turn and the sweep with the same frames', () => {
  const turns = [];
  const sweeps = [];
  for (const state of ['a', 'b']) {
    const parent = `.scp-pic[data-turn="${state}"]`;
    const turn = animation(parent + ' .scp-img');
    const sweep = animation(parent + '::before');
    turns.push(turn);
    sweeps.push(sweep);
    assert.match(turn.shorthand, /var\(--hv-spring\)/);
    assert.match(sweep.shorthand, /var\(--hv-ease\)/);
    const turnEnd = turn.frames.get('to') ?? turn.frames.get('100%');
    assert.equal(Number(turnEnd?.get('opacity') ?? style('.scp-img', 'opacity') ?? 1), 1);
    const sweepStart = sweep.frames.get('from') ?? sweep.frames.get('0%');
    const sweepEnd = sweep.frames.get('to') ?? sweep.frames.get('100%');
    assert.equal(sweepStart.get('transform'), 'translateX(-130%)');
    assert.equal(sweepEnd.get('transform'), 'translateX(130%)');
  }
  for (const [first, second] of [turns, sweeps]) {
    assert.notEqual(first.name, second.name);
    assert.deepEqual(first.frames, second.frames);
  }
  assert.equal(style('.scp-pic', 'overflow'), 'hidden');
  assert.equal(style('.scp-pic::before', 'transform'), 'translateX(-130%)');
});

test('K6, M5, M9: in reduced motion the lens still selects its pill while both preview states stay still', () => {
  for (const group of ['.scp-kinds', '.scp-sizes']) {
    const lens = group + '::before';
    const rest = style(lens, 'transform');
    assert.match(rest, /translateX\(.*--scp-k/);
    assert.equal(style(lens, 'transform', HOVER, REDUCED), rest);
    assert.equal(style(lens, 'transition', HOVER, REDUCED), 'none');
  }
  for (const state of ['a', 'b']) {
    const parent = `.scp-pic[data-turn="${state}"]`;
    for (const target of [parent + ' .scp-img', parent + '::before']) {
      assert.equal(style(target, 'animation', HOVER, REDUCED), 'none', target);
    }
  }
  assert.equal(style('.scp-pic', 'transform', HOVER, REDUCED), 'none');
  assert.equal(style('.scp-pic::after', 'display', HOVER, REDUCED), 'none');
  for (const control of ['.scp-kind', '.scp-size', '.scp-act']) {
    for (const state of [':hover', ':active']) {
      assert.equal(style(control + state, 'transform', HOVER, REDUCED), 'none');
    }
  }
});

test('D9, M5, M7: busy downloads stay still and selected pills keep their text color', () => {
  const states = [['[aria-busy="true"]', 0.75, 'progress'], ['[disabled]', 0.5, 'not-allowed']];
  for (const [attribute, opacity, cursor] of states) {
    const download = '.scp-down' + attribute;
    assert.equal(Number(style(download, 'opacity')), opacity);
    assert.equal(style(download, 'cursor'), cursor);
    assert.equal(style(download + ':hover', 'transform', HOVER), 'none');
    assert.equal(style(download + ':hover', 'filter', HOVER), 'none');
    assert.equal(style(download + ':active', 'transform'), 'none');
  }
  for (const control of ['.scp-kind', '.scp-size']) {
    assert.equal(style(control + '[aria-pressed="true"]', 'color'), 'var(--hv-paper)');
    assert.equal(style(control + ':active', 'transform', HOVER), 'scale(.96)');
    assert.equal(style(control + ':hover', 'color', HOVER), 'var(--hv-paper)');
    assert.doesNotMatch(style(control, 'transition'), /\b(?:color|all)\b/);
  }
});
