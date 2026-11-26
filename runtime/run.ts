// LeetCode-like runner.
//   node runtime/run.ts run <problem>     -> runs cases.txt in-process (debuggable)
//   node runtime/run.ts submit <problem>  -> runs the hidden testcases from judge.ts
// <problem> is a folder path or a folder-name prefix such as "04".
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { Worker } from 'node:worker_threads';
import type { Judge } from './types.ts';

const PROBLEMS_DIR = resolve(import.meta.dirname, '..', 'problems');
const STARTUP_LIMIT_MS = 10_000;

const { positionals, values } = parseArgs({ allowPositionals: true, options: { solution: { type: 'string' } } });
const [mode, problemArg] = positionals;
if ((mode !== 'run' && mode !== 'submit') || !problemArg) {
  fail('Usage: npm run run <problem>   |   npm run submit <problem>      (e.g. npm run run 04)');
}

const dir = findProblemDir(problemArg);
const judge: Judge = (await import(pathToFileURL(join(dir, 'judge.ts')).href)).default;
const solutionPath = resolve(values.solution ?? join(dir, 'solution.ts'));
const equals = judge.equals ?? ((a, b) => JSON.stringify(a) === JSON.stringify(b));
const format = judge.format ?? ((v) => JSON.stringify(v) ?? String(v));

process.exitCode = mode === 'run' ? await run() : await submit();

function fail(message: string): never {
  console.error(message);
  process.exit(2);
}

function findProblemDir(arg: string): string {
  if (existsSync(join(resolve(arg), 'judge.ts'))) return resolve(arg);
  const matches = readdirSync(PROBLEMS_DIR).filter((d) => d.startsWith(arg) && existsSync(join(PROBLEMS_DIR, d, 'judge.ts')));
  if (matches.length === 1) return join(PROBLEMS_DIR, matches[0]);
  fail(matches.length ? `Ambiguous problem "${arg}": ${matches.join(', ')}` : `Problem not found: ${arg}`);
}

/** cases.txt: one JSON value per line, `params.length` lines per case. Blank lines and `#` comments are ignored. */
function parseCases(text: string): unknown[][] {
  const lines = text
    .split('\n')
    .map((l, i) => ({ text: l.trim(), no: i + 1 }))
    .filter((l) => l.text && !l.text.startsWith('#'));
  const values = lines.map((l) => {
    try {
      return JSON.parse(l.text);
    } catch {
      fail(`cases.txt line ${l.no}: not valid JSON: ${l.text}`);
    }
  });
  const n = judge.params.length;
  if (values.length % n) fail(`cases.txt: ${values.length} values, but each case needs ${n} (${judge.params.join(', ')})`);
  return Array.from({ length: values.length / n }, (_, i) => values.slice(i * n, i * n + n));
}

function printInput(args: unknown[]) {
  judge.params.forEach((p, i) => console.log(`${i ? '          ' : 'Input:    '}${p} = ${JSON.stringify(args[i])}`));
}

async function loadSolution(): Promise<(...args: unknown[]) => unknown> {
  const solve = (await import(pathToFileURL(solutionPath).href))[judge.fn];
  if (typeof solve !== 'function') fail(`${solutionPath} must export a function named "${judge.fn}"`);
  return solve;
}

async function run(): Promise<number> {
  const solve = await loadSolution();
  const cases = parseCases(readFileSync(join(dir, 'cases.txt'), 'utf8'));
  let passed = 0;
  for (const [i, args] of cases.entries()) {
    console.log(`\n── Case ${i + 1} ${'─'.repeat(40)}`);
    printInput(args);
    const invalid = judge.validate(...structuredClone(args));
    if (invalid) {
      console.log(`✗ Invalid input: ${invalid}`);
      continue;
    }
    const expected = judge.reference(...structuredClone(args));
    let output: unknown;
    try {
      output = solve(...structuredClone(args)); // your console.log output appears above "Output:"
    } catch (e) {
      console.log(`✗ Runtime Error\n${e instanceof Error ? e.stack : e}`);
      continue;
    }
    const ok = equals(output, expected, args);
    if (ok) passed++;
    console.log(`Output:   ${format(output)}\nExpected: ${format(expected)}\n${ok ? '✓ Accepted' : '✗ Wrong Answer'}`);
  }
  console.log(`\n${passed}/${cases.length} cases passed`);
  return passed === cases.length ? 0 : 1;
}

type Verdict =
  | { kind: 'Accepted'; ms: number }
  | { kind: 'Wrong Answer'; index: number; output: unknown }
  | { kind: 'Runtime Error'; index: number; error: string }
  | { kind: 'Time Limit Exceeded'; index: number };

async function submit(): Promise<number> {
  const cases = judge.hidden();
  cases.forEach((args, i) => {
    const invalid = judge.validate(...structuredClone(args));
    if (invalid) throw new Error(`judge.ts bug: hidden case ${i} is invalid: ${invalid}`);
  });
  const expected = cases.map((args) => judge.reference(...structuredClone(args)));
  const limit = judge.timeLimitMs ?? 2000;

  const worker = new Worker(new URL('./worker.ts', import.meta.url), {
    workerData: { solutionPath, fn: judge.fn, cases },
  });
  const verdict = await new Promise<Verdict>((done) => {
    let index = 0;
    let totalMs = 0;
    let timer: NodeJS.Timeout | undefined;
    let settled = false;
    const finish = (v: Verdict) => {
      settled = true;
      clearTimeout(timer);
      worker.terminate();
      done(v);
    };
    const arm = (ms: number) => {
      clearTimeout(timer);
      timer = setTimeout(() => finish({ kind: 'Time Limit Exceeded', index }), ms);
    };
    worker.on('message', (msg) => {
      if (settled) return; // messages already queued before terminate()
      if (msg.type === 'ready') return arm(limit);
      if (msg.type === 'error') return finish({ kind: 'Runtime Error', index, error: msg.error });
      totalMs += msg.ms;
      if (!equals(msg.output, expected[index], cases[index])) return finish({ kind: 'Wrong Answer', index, output: msg.output });
      if (++index === cases.length) return finish({ kind: 'Accepted', ms: totalMs });
      arm(limit);
    });
    worker.on('error', (e: Error) => finish({ kind: 'Runtime Error', index, error: e.stack ?? String(e) }));
    arm(STARTUP_LIMIT_MS);
  });

  console.log(`\n${verdict.kind}`);
  if (verdict.kind === 'Accepted') {
    console.log(`${cases.length} / ${cases.length} testcases passed`);
    console.log(`Runtime: ${verdict.ms.toFixed(1)} ms (sum of all testcases)`);
    return 0;
  }
  const args = cases[verdict.index];
  console.log(`${verdict.index} / ${cases.length} testcases passed\n`);
  if (verdict.kind === 'Runtime Error') console.log(`${verdict.error}\n\nLast executed input:`);
  if (verdict.kind === 'Time Limit Exceeded') console.log(`Over ${limit} ms. Last executed input:`);
  printInput(args);
  if (verdict.kind === 'Wrong Answer') {
    console.log(`Output:   ${format(verdict.output)}\nExpected: ${format(expected[verdict.index])}`);
  }
  console.log(`\nPaste into cases.txt to debug:\n${args.map((a) => JSON.stringify(a)).join('\n')}`);
  return 1;
}
