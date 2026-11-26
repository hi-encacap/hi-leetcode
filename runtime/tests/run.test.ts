import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';

const runner = join(import.meta.dirname, '..', 'run.ts');
const fixture = (name: string) => join(import.meta.dirname, 'fixtures', '04', `${name}.ts`);

function cli(...args: string[]) {
  const r = spawnSync(process.execPath, [runner, ...args], { encoding: 'utf8' });
  return { code: r.status, out: r.stdout + r.stderr };
}

test('run reports each case of cases.txt against the reference', () => {
  const { code, out } = cli('run', '04', '--solution', fixture('accepted'));
  // cases.txt is the user's scratch file, so only assert on its shape.
  assert.equal(code, 0, out);
  assert.match(out, /Expected: \d+\.\d{5}/);
  assert.match(out, /^(\d+)\/\1 cases passed$/m);
});

test('run marks wrong output as Wrong Answer and exits 1', () => {
  const { code, out } = cli('run', '04', '--solution', fixture('wrong'));
  assert.equal(code, 1);
  assert.match(out, /✗ Wrong Answer/);
});

test('submit accepts a correct solution', () => {
  const { code, out } = cli('submit', '04', '--solution', fixture('accepted'));
  assert.equal(code, 0, out);
  assert.match(out, /^Accepted$/m);
});

test('submit shows the first failing input on Wrong Answer', () => {
  const { code, out } = cli('submit', '04', '--solution', fixture('wrong'));
  assert.equal(code, 1);
  assert.match(out, /^Wrong Answer$/m);
  assert.match(out, /Paste into cases.txt to debug/);
});

test('submit reports Runtime Error with the stack', () => {
  const { code, out } = cli('submit', '04', '--solution', fixture('throws'));
  assert.equal(code, 1);
  assert.match(out, /^Runtime Error$/m);
  assert.match(out, /Error: boom/);
});

test('submit kills an infinite loop as Time Limit Exceeded', () => {
  const { code, out } = cli('submit', '04', '--solution', fixture('tle'));
  assert.equal(code, 1);
  assert.match(out, /^Time Limit Exceeded$/m);
});

test('04 judge rejects input that breaks the constraints', () => {
  return import('../../problems/04-median-of-two-sorted-array/judge.ts').then(({ default: judge }) => {
    assert.match(judge.validate([3, 1], [2])!, /sorted/);
    assert.match(judge.validate([], [])!, /m \+ n/);
    assert.match(judge.validate([2e6], [])!, /10\^6/);
    assert.equal(judge.validate([1, 3], [2]), null);
  });
});
