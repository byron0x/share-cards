import assert from 'node:assert/strict';
import test from 'node:test';
import { cardOf, fileName, kindsOf } from '../../../site/share/words.js';
import { shareOf } from '../../public/cards.mjs';

test('R3, W4, W10: the card, handle and filename agree at both inclusive name lengths', () => {
  const share = shareOf('ada');
  const longName = 'a_very_long_name_020';
  for (const name of ['9_a', longName]) {
    share.name = name;
    for (const kind of ['passport', 'badge', 'payout', 'rank']) {
      const card = cardOf(share, { kind });
      assert.deepEqual([card.name, card.handle], [name, `@${name}`]);
      for (const size of ['wide', 'square']) {
        assert.equal(fileName(card, size), `hans-${name}-${kind}-${size}.png`);
      }
    }
  }
  for (const name of ['9_', longName + '1']) {
    share.name = name;
    assert.throws(() => kindsOf(share), RangeError);
    assert.throws(() => cardOf(share, { kind: 'passport' }), RangeError);
    assert.throws(() => fileName({ name, kind: 'passport' }, 'wide'), RangeError);
  }
});

test('R2, R3: the thirteenth badge is type checked before the maximum badge count is applied', () => {
  const share = shareOf('a_very_long_name_020');
  assert.equal(share.badges.length, 12);
  const extra = { ...share.badges[0], tier: '1' };
  share.badges.push(extra);
  assert.throws(() => kindsOf(share), TypeError);
  assert.throws(() => cardOf(share, { kind: 'payout' }), TypeError);
  extra.tier = 1;
  assert.throws(() => kindsOf(share), RangeError);
  share.badges.pop();
  const last = share.badges.at(-1);
  assert.equal(cardOf(share, { kind: 'badge', badge: last.id }).badge.id, last.id);
  assert.equal(cardOf(share, { kind: 'passport' }).more, 9);
});

test('R2, R3, W3: the whole share is checked before the choice, including a rank on a passport request', () => {
  const share = shareOf('ada');
  const choice = { kind: 'passport', badge: 2 };
  share.rank.place = 101;
  assert.throws(() => cardOf(share, choice), RangeError);
  share.rank.place = 100;
  assert.throws(() => cardOf(share, choice), TypeError);
  choice.badge = 'first-task';
  assert.equal(cardOf(share, choice).kind, 'passport');
  share.payout.role = 2;
  choice.kind = 'poster';
  assert.throws(() => cardOf(share, choice), TypeError);
  share.payout.role = 'checked';
  assert.throws(() => cardOf(share, choice), RangeError);
});

test('R3, W5: status and residency have separate allowed values across all twelve combinations', () => {
  const share = shareOf('otto99');
  const ordinary = { visitor: 'Visitor', temp: 'Temp Resident', permanent: 'Permanent Resident' };
  const priority = { citizen: 'Citizen', founder: 'Founder' };
  for (const [residency, word] of Object.entries(ordinary)) {
    for (const status of ['visitor', 'resident', 'citizen', 'founder']) {
      Object.assign(share, { residency, status });
      assert.equal(cardOf(share, { kind: 'passport' }).residency, priority[status] ?? word);
    }
  }
  Object.assign(share, { residency: 'resident', status: 'resident' });
  assert.throws(() => kindsOf(share), RangeError);
  Object.assign(share, { residency: 'temp', status: 'temp' });
  assert.throws(() => kindsOf(share), RangeError);
});
