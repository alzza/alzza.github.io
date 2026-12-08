import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import vm from 'node:vm';

// Same loading style as sfc-embed.test.mjs: run the browser script in a sandbox window.
const source = fs.readFileSync(path.resolve('public/note-paging.js'), 'utf8');
const sandbox = { window: {} };
vm.runInNewContext(source, sandbox);
const paging = sandbox.window.NotePaging;

test('normalizeSize accepts 20/30/50/all and falls back to 20', () => {
  for (const ok of ['20', '30', '50', 'all']) assert.equal(paging.normalizeSize(ok), ok);
  assert.equal(paging.normalizeSize('7'), '20');
  assert.equal(paging.normalizeSize(null), '20');
  assert.equal(paging.normalizeSize(undefined), '20');
});

test('pageCount rounds up and never drops below one page', () => {
  assert.equal(paging.pageCount(0, '20'), 1);
  assert.equal(paging.pageCount(20, '20'), 1);
  assert.equal(paging.pageCount(21, '20'), 2);
  assert.equal(paging.pageCount(120, '50'), 3);
  assert.equal(paging.pageCount(500, 'all'), 1);
});

test('pageRange slices the right rows and clamps the page', () => {
  assert.deepEqual({ ...paging.pageRange(45, '20', 1) }, { start: 0, end: 20 });
  assert.deepEqual({ ...paging.pageRange(45, '20', 3) }, { start: 40, end: 45 });
  assert.deepEqual({ ...paging.pageRange(45, '20', 99) }, { start: 40, end: 45 });
  assert.deepEqual({ ...paging.pageRange(45, '20', 0) }, { start: 0, end: 20 });
  assert.deepEqual({ ...paging.pageRange(45, 'all', 1) }, { start: 0, end: 45 });
  assert.deepEqual({ ...paging.pageRange(0, '20', 1) }, { start: 0, end: 0 });
});

test('pageList keeps the ends and the neighbours, with 0 for a gap', () => {
  assert.deepEqual([...paging.pageList(3, 1)], [1, 2, 3]);
  assert.deepEqual([...paging.pageList(10, 5)], [1, 2, 0, 4, 5, 6, 0, 9, 10]);
  assert.deepEqual([...paging.pageList(10, 1)], [1, 2, 0, 9, 10]);
  assert.deepEqual([...paging.pageList(1, 1)], [1]);
});
