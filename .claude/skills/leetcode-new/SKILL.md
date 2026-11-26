---
name: leetcode-new
description: Add a LeetCode problem from its URL — scaffold solution.ts and cases.txt, write judge.ts with hidden testcases, verify it.
argument-hint: "<leetcode problem URL>"
disable-model-invocation: true
---

Add the problem at `$ARGUMENTS` to `problems/`, ready for `npm run run` and `npm run submit`. The user solves it themselves: `judge.ts` holds a reference solution, so its code stays out of your replies.

## Steps

1. **Scaffold.** Run `npm run new "$ARGUMENTS"` (quote the URL: it has `?` and `&`). It creates `problems/<id>-<slug>/` with `solution.ts` and `cases.txt`, and prints the signature and the statement. On a non-zero exit, relay its message to the user and stop.
2. **Write `judge.ts`** in that folder, modelled on `problems/04-median-of-two-sorted-array/judge.ts` and the `Judge` contract in `runtime/types.ts`. Rules below. Done when every field is filled from the statement.
3. **Verify.** All three must hold; fix `judge.ts` and repeat until they do:
   - `npm run typecheck` reports no error in `judge.ts`. The unsolved stub in `solution.ts` may report `TS2355`; leave it, the user fills the body.
   - `npm run run <id>` prints, for every example, an `Expected:` equal to the statement's `Output`.
   - Submitting the reference is Accepted: write a scratchpad file `export const <fn> = judge.reference;` (importing `judge.ts` by absolute path), run `node runtime/run.ts submit <id> --solution <that file>`, and see `Accepted` in a few seconds.
4. **Report** in a few lines: folder, title and difficulty, hidden testcase count, and the commands `npm run run <id>` / `npm run submit <id>`.

## judge.ts rules

- **params**: the parameter names from the printed signature, in order.
- **validate**: one check per constraint in the statement, with the constraint as the message. Also check every type (integer vs float, string charset, array shape).
- **reference**: obviously correct over fast: brute force or direct simulation. Switch to a well-known efficient algorithm only when brute force at max constraints takes over ~50 ms per case.
- **equals / format** (defaults are JSON equality and `JSON.stringify`):
  - float output → `Math.abs(actual - expected) <= 1e-5`, format with `toFixed(5)`.
  - "return in any order" → compare sorted copies.
  - "return any valid answer" → check the output against the input (`equals` receives `args`), using `expected` only for derived facts like the optimal size.
- **hidden**: the statement's examples first, then handwritten edge cases, then seeded random cases from `rng(<id>)` in `runtime/random.ts`. Edge cases cover each constraint's min and max, the boundaries where the answer flips, duplicates and sorted/reversed shapes where they apply, and max-size inputs. Small input domains (like `1 <= n <= 50`) get every value enumerated. Aim for 100–500 cases.
- **timeLimitMs**: leave the default unless the statement's limits make a correct optimal solution need more.
