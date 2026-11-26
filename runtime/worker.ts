// Runs the hidden testcases off the main thread so an infinite loop can be killed (TLE).
import { parentPort, workerData } from 'node:worker_threads';
import { pathToFileURL } from 'node:url';
import { performance } from 'node:perf_hooks';

const { solutionPath, fn, cases } = workerData as { solutionPath: string; fn: string; cases: unknown[][] };
const port = parentPort!;

const solve = (await import(pathToFileURL(solutionPath).href))[fn];
if (typeof solve !== 'function') throw new Error(`${solutionPath} must export a function named "${fn}"`);

// Like LeetCode submit: stdout of hundreds of testcases is not shown.
console.log = console.info = console.debug = console.warn = () => {};

port.postMessage({ type: 'ready' });
for (const args of cases) {
  try {
    const start = performance.now();
    const output = solve(...args);
    port.postMessage({ type: 'result', output, ms: performance.now() - start });
  } catch (e) {
    port.postMessage({ type: 'error', error: e instanceof Error ? e.stack : String(e) });
    break;
  }
}
