import assert from 'node:assert/strict';
import test from 'node:test';
import { mountShare } from '../../../site/share/panel.js';
import { shareOf } from '../../public/cards.mjs';
import { makeStage } from '../../public/fake-dom.mjs';

test('P4, P13: Tab from Close in the top share panel is left to the browser', (t) => {
  const { document, window, stage } = makeStage();
  const lower = mountShare({ document, window });
  const upper = mountShare({ document, window });
  t.after(() => {
    upper.destroy();
    lower.destroy();
  });

  lower.open({ share: shareOf('ada'), link: 'https://app.joinhans.io/@ada' });
  const lowerClose = document.activeElement;
  assert.equal(stage.key('Tab').defaultPrevented, false, 'Tab from Close works with one panel');

  upper.open({ share: shareOf('otto99'), link: 'https://app.joinhans.io/@otto99' });
  const upperClose = document.activeElement;
  assert.notEqual(upperClose, lowerClose);
  assert.ok(upperClose.classList.contains('scp-x'));
  assert.equal(stage.key('Tab').defaultPrevented, false, 'Tab must advance from Close to the first kind');
});
