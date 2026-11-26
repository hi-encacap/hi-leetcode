---
name: leetcode-analysis
description: LeetCode-style "Analysis" of a problem's solution.ts — verdict, approach, efficiency, code style, related challenges.
argument-hint: "[problem prefix, e.g. 04]"
disable-model-invocation: true
---

Produce the same Analysis card LeetCode shows after a submission, for one problem in `problems/`. The analysis is read-only: `solution.ts` stays exactly as the user wrote it.

## Steps

1. **Resolve the problem.** Use `$ARGUMENTS` as the folder prefix under `problems/`. Without arguments, use the problem folder of the file open in the IDE. Still ambiguous: ask which problem. Done when one `problems/<nn>-<slug>/` folder is chosen.
2. **Submit.** Run `npm run submit <nn>`. Done when you have the verdict line, `X / N testcases passed`, and the runtime (Accepted only).
3. **Read.** Read `solution.ts`, and `judge.ts` for the constraints and parameter names. Identify the problem from the folder slug and the URL in `solution.ts`.
4. **Analyze.** Fill every field of the card from the rules below. Done when no placeholder is left.
5. **Print** the card as your whole reply, nothing before or after it.

## Card

Print as plain Markdown so long sentences wrap in the chat panel. Keep every value outside code blocks; only identifiers, complexities, and code fragments go in inline backticks. Labels verbatim:

```markdown
**<Verdict>** · <X> / <N> testcases passed

<✓|✗> Approach · <✓|✗> Efficiency · <✓|✗> Code Style

<one-line message>

### Approach
- **Current:** <Tag> / <Tag> / <Tag>
- **Suggested:** <Tag> / <Tag>
- **Key Idea:** <one sentence>
- **Consider:** <one question>

### Runtime & Memory
- **Runtime:** <ms> ms · Beats N/A
- **Memory:** N/A

### Efficiency
- **Current complexity:** `O(...)`
- **Suggested complexity:** `O(...)`
- **Suggestions:** <one or two sentences>

### Code Style
- **Readability:** <Excellent|Good|Fair|Poor>
- **Structure:** <Excellent|Good|Fair|Poor>
- **Suggestions:** <one or two sentences>

### More challenges
- <number>. <title>
```

## Rules

- **Language:** labels and tags stay English, as on LeetCode. Free-text values (message, Key Idea, Consider, Suggestions) use the language the user chats in.
- **Verdict, counts, runtime** come from the submit output verbatim. Non-Accepted verdicts print `**Runtime:** N/A`.
- **Beats and Memory** print `N/A`: the local runtime has no distribution of other submissions and no memory measurement.
- **Tags** use LeetCode's topic names (Array, Two Pointers, Binary Search, Divide and Conquer, Sorting, Hash Table, Dynamic Programming, ...). Current describes the code as written; Suggested describes the optimal approach for this problem.
- **Checks:** Approach ✓ when Current already uses the Suggested approach. Efficiency ✓ when Current complexity equals Suggested complexity. Code Style ✓ when both ratings are Good or Excellent.
- **Message:** Accepted → "Congratulations! You passed." plus a short nudge toward the weakest check. Otherwise → name the verdict and point at the failing input the submit printed.
- **Hints, spoiler-free:** Key Idea names the idea behind the optimal approach; Consider is a Socratic question that steers toward it. Both stay at hint level, like LeetCode: no code, no step-by-step algorithm.
- **Complexity** is derived from the code as written (time; add space only when it differs from the suggested). Use the problem's own size names (e.g. `M`, `N` for `nums1`, `nums2`).
- **Code Style** judges naming, dead code, redundant branches, mutation, and TypeScript idioms in `solution.ts`; Suggestions cite concrete lines.
- **More challenges:** one to three real LeetCode problems on the same technique, number and exact title, each one you are certain exists.
