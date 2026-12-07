import assert from 'node:assert/strict';
import test from 'node:test';
import { cardOf, postLink } from '../../../site/share/words.js';
import { shareOf } from '../../public/cards.mjs';

test('passport captions apply the status and residency rules with and without a Hansian number', () => {
  const labels = { visitor: 'Visitor', temp: 'Temp Resident', permanent: 'Permanent Resident' };
  const statusLabels = { founder: 'Founder', citizen: 'Citizen' };
  for (const status of ['visitor', 'resident', 'citizen', 'founder']) {
    for (const [residency, label] of Object.entries(labels)) {
      for (const hansian of [null, '0000', '9999']) {
        const share = { ...shareOf('zed'), status, residency, hansian, level: 0 };
        const card = cardOf(share, { kind: 'passport' });
        const word = statusLabels[status] ?? label;
        const facts = (hansian === null ? '' : `Hansian #${hansian}, `) + `Level 0, ${word}`;
        assert.equal(card.hansian, hansian === null ? 'Your story starts here' : 'Hansian #' + hansian);
        assert.equal(card.residency, word);
        assert.equal(card.alt, 'Passport of @zed: ' + facts);
        assert.equal(card.post, 'My passport in @hanssociety: ' + facts + '.');
      }
    }
  }
});

test('an omitted passport badge remains available as its own card, with its full tier label', () => {
  const share = shareOf('a_very_long_name_020');
  const badge = share.badges.find(entry => entry.id === 'society-top-3');
  const others = share.badges.filter(entry => entry !== badge);
  share.badges = [...others, { ...badge, tier: 3 }];
  const passport = cardOf(share, { kind: 'passport' });
  assert.deepEqual(passport.badges.map(entry => entry.id), others.slice(0, 3).map(entry => entry.id));
  assert.equal(passport.more, 9);
  const card = cardOf(share, { kind: 'badge', badge: 'society-top-3' });
  assert.equal(card.badge.label, 'Society top 3 III');
  assert.equal(card.alt, '@a_very_long_name_020 earned the Society top 3 III badge');
  assert.equal(card.post, 'I earned the Society top 3 III badge in @hanssociety.');
});

test('only the displayed payout title is shortened, and punctuation survives in the caption and post', () => {
  const prefix = 'Factory badges: tests & review';
  const link = 'https://app.joinhans.io/@zed';
  for (const [title, display] of [
    [prefix + ' A', prefix + ' A'],
    [prefix + ' (phase 2)!', prefix + '\u2026'],
  ]) {
    const payout = { title, grade: 100, role: 'checked', ubai: 100001 };
    const card = cardOf({ ...shareOf('zed'), payout }, { kind: 'payout' });
    assert.equal(card.title, display);
    assert.equal(card.alt, `@zed checked ${title}: graded 100, 100,001 UBAI`);
    const post = `I checked ${title} in the @hanssociety Factory: graded 100, 100,001 UBAI earned.`;
    assert.equal(card.post, post);
    assert.deepEqual([...new URL(postLink(card, link)).searchParams], [['text', post], ['url', link]]);
  }
});

test('changing the name updates every accessible caption and preserves each first-person post', () => {
  const share = shareOf('ada');
  const renamed = { ...share, name: 'summer_7' };
  for (const kind of ['passport', 'badge', 'payout', 'rank']) {
    const before = cardOf(share, { kind });
    const after = cardOf(renamed, { kind });
    assert.equal(after.handle, '@summer_7');
    assert.ok(before.alt.includes('@ada'));
    assert.equal(after.alt, before.alt.replace('@ada', '@summer_7'));
    assert.equal(after.post, before.post);
  }
});
