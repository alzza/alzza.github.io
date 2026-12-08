import assert from 'node:assert/strict';
import test from 'node:test';
import { latestOpenNote } from '../src/lib/latest-note.mjs';

test('skips password-protected notes and takes the newest open one', () => {
  const notes = [
    { title: 'locked newest', passwordRequired: true },
    { title: 'open newest' },
    { title: 'older', passwordRequired: false },
  ];
  assert.equal(latestOpenNote(notes).title, 'open newest');
});

test('returns the first note when none is protected', () => {
  assert.equal(latestOpenNote([{ title: 'a' }, { title: 'b' }]).title, 'a');
});

test('returns undefined when every note is protected or the list is empty', () => {
  assert.equal(latestOpenNote([{ passwordRequired: true }]), undefined);
  assert.equal(latestOpenNote([]), undefined);
});
