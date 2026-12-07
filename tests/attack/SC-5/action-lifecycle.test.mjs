import assert from 'node:assert/strict';
import test from 'node:test';
import { mountShare } from '../../../site/share/panel.js';
import { shareOf } from '../../public/cards.mjs';
import { makeStage } from '../../public/fake-dom.mjs';

const settle = () => new Promise(resolve => setImmediate(resolve));

function page() {
  const { document, window, stage } = makeStage();
  const panel = mountShare({ document, window });
  const open = (name, kind = 'passport') => panel.open({
    share: shareOf(name), link: 'https://app.joinhans.io/@' + name, kind,
  });
  const q = selector => document.body.querySelector(selector);
  return { stage, panel, open, q, press: selector => stage.click(q(selector)), said: () => q('.scp-said').textContent };
}

test('an earlier export cannot overwrite or shorten a replacement member’s copy feedback', async () => {
  for (const loaded of [false, true]) {
    const p = page();
    p.open('ada', 'rank');
    p.press('[data-size="square"]');
    p.press('.scp-down');
    p.panel.close();
    p.stage.advance(199);
    p.open('zed');
    p.press('.scp-copy');
    await settle();
    assert.deepEqual(p.stage.copied, ['https://app.joinhans.io/@zed']);
    p.stage.advance(2399);
    p.stage.finishPictures(loaded);
    assert.equal(p.said(), 'Link copied');
    assert.equal(p.stage.timerCount(), 1);
    assert.deepEqual(p.stage.saved.map(file => file.download), loaded ? ['hans-ada-rank-square.png'] : []);
    p.stage.advance(1);
    assert.equal(p.said(), '');
    assert.equal(p.stage.timerCount(), 0);
  }
});

test('a delayed clipboard reply replaces the download message and starts its own display interval', async () => {
  for (const [clipboard, expected] of [['ok', 'Link copied'], ['refuse', 'Copy failed']]) {
    const p = page();
    p.open('ada');
    p.press('.scp-down');
    p.stage.clipboard = clipboard;
    p.press('.scp-copy');
    p.stage.finishPictures();
    assert.equal(p.said(), 'Downloaded');
    p.stage.advance(2300);
    await settle();
    assert.equal(p.said(), expected);
    assert.equal(p.stage.timerCount(), 1);
    p.stage.advance(2399);
    assert.equal(p.said(), expected);
    p.stage.advance(1);
    assert.equal(p.said(), '');
  }
});

test('after a failed export the retry uses the newly displayed badge and size', () => {
  const p = page();
  p.open('ada', 'payout');
  p.press('.scp-down');
  p.press('[data-kind="badge"]');
  p.press('[data-size="square"]');
  p.press('.scp-down');
  assert.equal(p.stage.pictures.length, 1);
  p.stage.canvas = 'no-context';
  p.stage.finishPictures();
  assert.equal(p.said(), 'Download failed');
  assert.equal(p.q('.scp-down').hasAttribute('aria-busy'), false);
  assert.deepEqual(p.stage.saved, []);

  p.stage.canvas = 'ok';
  const source = p.q('.scp-img').getAttribute('src');
  p.press('.scp-down');
  assert.equal(p.stage.pictures[0].src, source);
  p.stage.finishPictures();
  assert.deepEqual(p.stage.drawn[0].args.slice(1), [0, 0, 1080, 1080]);
  assert.deepEqual(p.stage.saved.map(file => file.download), ['hans-ada-badge-square.png']);
  assert.equal(p.said(), 'Downloaded');
  assert.equal(p.stage.timerCount(), 1);
  p.press('[data-size="wide"]');
  assert.equal(p.said(), '');
  assert.equal(p.stage.timerCount(), 0);
});
