import assert from 'node:assert/strict';
import test from 'node:test';
import { postLink } from '../../../site/share/words.js';

test('W9: a full-length post retains punctuation and spaces alongside a full-length member path', () => {
  const phrase = "A & B + C: who's #1? ";
  const post = phrase.repeat(Math.ceil(240 / phrase.length)).slice(0, 240);
  const path = 'members/@ada_1/' + 'x'.repeat(85);
  const link = 'https://app.joinhans.io/' + path;
  assert.equal(path.length, 100);
  assert.equal(post.length, 240);
  const result = new URL(postLink({ post }, link));
  assert.equal(result.pathname, '/intent/post');
  assert.deepEqual(Array.from(result.searchParams), [['text', post], ['url', link]]);
  assert.equal(result.hash, '');
  assert.throws(() => postLink({ post: post + '!' }, link), RangeError);
  assert.throws(() => postLink({ post }, link + 'x'), RangeError);
});
