import assert from 'node:assert/strict';
import test from 'node:test';
import { Reel } from './Reel.js';

const clip = { title: 'Illustrative keyboard clip', videoUrl: '/media/keyboard-demo.webm' };

test('endorsements has Number type, default zero, and minimum zero', () => {
  const field = Reel.schema.path('endorsements');
  assert.equal(field.instance, 'Number');
  assert.equal(field.options.default, 0);
  assert.equal(field.options.min, 0);
  const reel = new Reel(clip);
  assert.equal(reel.endorsements, 0);
  assert.equal(reel.validateSync(), undefined);
});

test('accepts a valid nonnegative count', () => {
  const reel = new Reel({ ...clip, endorsements: 5 });
  assert.equal(reel.validateSync(), undefined);
});

test('rejects negative and nonnumeric endorsements', () => {
  for (const endorsements of [-1, 'invalid']) {
    assert.ok(new Reel({ ...clip, endorsements }).validateSync().errors.endorsements);
  }
});

test('title and videoUrl are required', () => {
  const errors = new Reel().validateSync().errors;
  assert.ok(errors.title);
  assert.ok(errors.videoUrl);
});
