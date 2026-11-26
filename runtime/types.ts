// Contract every problem's judge.ts implements.
export type Judge<Args extends unknown[] = any[], Out = any> = {
  /** Name of the function solution.ts must export. */
  fn: string;
  /** Parameter names, in order. Also the number of lines per case in cases.txt. */
  params: string[];
  /** Returns an error message when the input breaks the problem's constraints, otherwise null. */
  validate: (...args: Args) => string | null;
  /** Trusted (brute-force) solution used to compute expected outputs. */
  reference: (...args: Args) => Out;
  /** Defaults to JSON equality. `args` lets "return any valid answer" problems check the output against the input. */
  equals?: (actual: unknown, expected: Out, args: Args) => boolean;
  /** Defaults to JSON.stringify. */
  format?: (value: unknown) => string;
  /** Hidden testcases used by submit. */
  hidden: () => Args[];
  /** Per-testcase time limit for submit. Defaults to 2000 ms. */
  timeLimitMs?: number;
};
