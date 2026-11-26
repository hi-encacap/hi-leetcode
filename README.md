# welcome-to-leetcode

Local LeetCode runtime for TypeScript: Run, debug, and Submit against hidden testcases. Needs Node 24+ (runs `.ts` natively, no build step).

## Usage

```sh
npm run run 04      # run cases.txt of problem 04, compare with the expected output
npm run submit 04   # run the hidden testcases: Accepted / Wrong Answer / Runtime Error / Time Limit Exceeded
```

Add a problem: `/leetcode-new <url>` in Claude Code. It runs `npm run new "<url>"` (scaffolds `solution.ts` and `cases.txt` from LeetCode) and writes `judge.ts`. Design problems, `ListNode`/`TreeNode`, and in-place (`void`) problems are not supported yet.

Debug: open `solution.ts` (or any file of the problem), set a breakpoint, press F5 and choose **Run current problem**.

## Layout

```text
problems/<nn>-<slug>/   one folder per problem (files below)
runtime/                runner, worker, Judge contract
runtime/tests/          runtime tests and fixture solutions
```

## Problem folder

| File          | Who writes it | What                                                                          |
| ------------- | ------------- | ----------------------------------------------------------------------------- |
| `solution.ts` | you           | Exports the function. Remove `export` when pasting into LeetCode.             |
| `cases.txt`   | you           | Custom testcases: one JSON value per line, in parameter order. `#` = comment. |
| `judge.ts`    | runtime       | Constraints, brute-force reference, hidden testcases. Contains spoilers.      |

The `Judge` contract is in `runtime/types.ts`.

## Development

```sh
npm test            # runtime tests
npm run typecheck
```
