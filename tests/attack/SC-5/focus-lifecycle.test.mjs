import assert from 'node:assert/strict';
import test from 'node:test';
import { mountShare } from '../../../site/share/panel.js';
import { shareOf } from '../../public/cards.mjs';
import { makeStage } from '../../public/fake-dom.mjs';

function request(name, kind = 'passport') {
  return { share: shareOf(name), link: 'https://app.joinhans.io/@' + name, kind };
}

function page() {
  const env = makeStage();
  const { document, stage } = env;
  const opener = document.createElement('button');
  document.body.appendChild(opener);
  stage.focus(opener);
  return { ...env, opener, panel: mountShare(env) };
}

test('P7, P9, P13: changing kind or size keeps the focused control and the browser handles interior Tab', () => {
  const { document, stage, opener, panel } = page();
  panel.open(request('ada'));
  const root = document.body.querySelector('.scp');
  const close = root.querySelector('.scp-x');
  const download = root.querySelector('.scp-down');
  const kinds = root.querySelector('.scp-kinds').children;
  const sizes = root.querySelector('.scp-sizes').children;
  for (const button of [...kinds.slice(1), sizes[1], kinds[0], sizes[0]]) {
    stage.tap(button);
    assert.equal(document.activeElement, button);
    assert.equal(button.getAttribute('aria-pressed'), 'true');
    assert.equal(stage.key('Tab').defaultPrevented, false);
    assert.equal(stage.key('Tab', { shiftKey: true }).defaultPrevented, false);
  }
  assert.equal(stage.writes.length, 1);
  stage.focus(download);
  assert.equal(stage.key('Tab').defaultPrevented, true);
  assert.equal(document.activeElement, close);
  assert.equal(stage.key('Tab', { shiftKey: true }).defaultPrevented, true);
  assert.equal(document.activeElement, download);
  assert.equal(stage.key('Escape').defaultPrevented, true);
  assert.equal(document.activeElement, opener);
  panel.destroy();
});

test('P6, P7, P13: reopening for a member with one kind replaces the old controls and their keyboard boundary', () => {
  const { document, stage, opener, panel } = page();
  panel.open(request('ada', 'rank'));
  const root = document.body.querySelector('.scp');
  const previousClose = root.querySelector('.scp-x');
  const previousRank = root.querySelector('[data-kind="rank"]');
  stage.tap(root.querySelector('[data-size="square"]'));
  panel.open(request('otto99'));
  assert.deepEqual(root.querySelector('.scp-kinds').children.map((b) => b.getAttribute('data-kind')), ['passport']);
  assert.equal(root.getAttribute('data-size'), 'square');
  assert.equal(root.contains(previousRank), false);
  assert.equal(root.contains(previousClose), false);
  stage.click(previousRank);
  stage.click(previousClose);
  assert.equal(root.getAttribute('data-state'), 'open');
  assert.equal(root.getAttribute('data-kind'), 'passport');
  const close = root.querySelector('.scp-x');
  assert.equal(document.activeElement, close);
  assert.equal(stage.key('Tab', { shiftKey: true }).defaultPrevented, true);
  assert.equal(document.activeElement, root.querySelector('.scp-down'));
  assert.equal(stage.key('Tab').defaultPrevented, true);
  assert.equal(document.activeElement, close);
  stage.key('Escape');
  assert.equal(document.activeElement, opener);
  panel.destroy();
});

test('P6, P14, P18: a fresh mount handles keys after teardown while the page retains its key listener', () => {
  const { document, window, stage, opener, panel } = page();
  let pageKeys = 0;
  const hostKey = () => { pageKeys += 1; };
  document.addEventListener('keydown', hostKey);
  const baseline = stage.listenerCount();
  panel.open(request('mira', 'badge'));
  const old = document.body.querySelector('.scp');
  const oldClose = old.querySelector('.scp-x');
  stage.key('Escape');
  stage.advance(199);
  panel.destroy();
  assert.equal(stage.listenerCount(), baseline);
  assert.equal(stage.timerCount(), 0);
  const next = mountShare({ document, window });
  next.open(request('zed', 'payout'));
  const current = document.body.querySelector('.scp');
  assert.notEqual(current, old);
  stage.click(oldClose);
  stage.advance(1);
  assert.equal(current.getAttribute('data-state'), 'open');
  assert.equal(document.activeElement, current.querySelector('.scp-x'));
  assert.equal(stage.listenerCount(), baseline + 5);
  panel.destroy();
  assert.equal(stage.key('Escape').defaultPrevented, true);
  assert.equal(document.activeElement, opener);
  next.destroy();
  assert.equal(stage.key('Escape').defaultPrevented, false);
  assert.equal(pageKeys, 3);
  assert.equal(stage.listenerCount(), baseline);
  assert.equal(stage.timerCount(), 0);
  document.removeEventListener('keydown', hostKey);
});
