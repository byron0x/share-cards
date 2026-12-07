import assert from 'node:assert/strict';
import test from 'node:test';
import { mountShare } from '../../../site/share/panel.js';
import { shareOf } from '../../public/cards.mjs';
import { makeStage } from '../../public/fake-dom.mjs';

test('the visible Download PNG button stays busy when a new card is opened during an export', () => {
  const { document, window, stage } = makeStage();
  const panel = mountShare({ document, window });
  const button = () => document.body.querySelector('.scp-down');
  panel.open({ share: shareOf('ada'), link: 'https://app.joinhans.io/@ada' });
  stage.click(button());
  assert.equal(button().getAttribute('aria-busy'), 'true');

  panel.open({ share: shareOf('zed'), link: 'https://app.joinhans.io/@zed' });
  stage.click(button());
  assert.equal(stage.pictures.length, 1, 'the original export is still running and blocks a second one');
  assert.equal(button().getAttribute('aria-busy'), 'true', 'the current button must expose that pending state');
  stage.finishPictures();
  assert.equal(button().hasAttribute('aria-busy'), false);
});
