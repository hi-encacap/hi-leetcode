// Judge for https://leetcode.com/problems/median-of-two-sorted-arrays
// Contains a brute-force reference solution: don't read it if you want to stay unspoiled.
import type { Judge } from '../../runtime/types.ts';
import { rng } from '../../runtime/random.ts';

type Args = [nums1: number[], nums2: number[]];

const MAX_LEN = 1000;
const MAX_VAL = 1e6;
const EPS = 1e-5; // LeetCode accepts answers within 10^-5

const sorted = (a: number[]) => a.sort((x, y) => x - y);
const range = (n: number, from = 0) => Array.from({ length: n }, (_, i) => from + i);

function validate(nums1: number[], nums2: number[]): string | null {
  for (const [name, a] of [['nums1', nums1], ['nums2', nums2]] as const) {
    if (!Array.isArray(a) || !a.every(Number.isInteger)) return `${name} must be an array of integers`;
    if (a.length > MAX_LEN) return `${name}.length must be <= ${MAX_LEN}`;
    if (a.some((x) => Math.abs(x) > MAX_VAL)) return `${name}[i] must be in [-10^6, 10^6]`;
    if (a.some((x, i) => i > 0 && a[i - 1] > x)) return `${name} must be sorted in non-decreasing order`;
  }
  if (nums1.length + nums2.length < 1) return 'm + n must be >= 1';
  return null;
}

function reference(nums1: number[], nums2: number[]): number {
  const all = sorted([...nums1, ...nums2]);
  const mid = all.length >> 1;
  return all.length % 2 ? all[mid] : (all[mid - 1] + all[mid]) / 2;
}

function hidden(): Args[] {
  const handwritten: Args[] = [
    // examples
    [[1, 3], [2]],
    [[1, 2], [3, 4]],
    // one side empty
    [[], [1]],
    [[2], []],
    [[], [2, 3]],
    [[], [1, 2, 3, 4]],
    [[1, 2, 3, 4, 5], []],
    // single elements
    [[1], [1]],
    [[1], [2]],
    [[2], [1]],
    // disjoint ranges
    [[1, 2, 3], [4, 5, 6]],
    [[4, 5, 6], [1, 2, 3]],
    [[1, 2], [3]],
    [[3], [1, 2]],
    // interleaved
    [[1, 3, 5, 7, 9], [2, 4, 6, 8, 10]],
    [[2, 4, 6, 8], [1, 3, 5, 7, 9]],
    // single vs many, median inside / outside the short array
    [[3], [1, 2, 4, 5]],
    [[1], [2, 3, 4, 5, 6]],
    [[6], [1, 2, 3, 4, 5]],
    [[0], [1, 2, 3, 4]],
    // duplicates
    [[1, 1, 1, 1], [1, 1, 1]],
    [[1, 2, 2, 2, 3], [2, 2, 2]],
    [[1, 1], [1, 2]],
    // negatives and bounds
    [[-5, -3, -1], [-4, -2]],
    [[-MAX_VAL], [MAX_VAL]],
    [[MAX_VAL, MAX_VAL], [MAX_VAL]],
    [[-MAX_VAL, -MAX_VAL], [-MAX_VAL, -MAX_VAL]],
    [[-1, 0, 1], [0]],
    // max sizes
    [range(MAX_LEN), []],
    [[], range(MAX_LEN)],
    [range(MAX_LEN), range(MAX_LEN, MAX_LEN)],
    [range(MAX_LEN, MAX_LEN), range(MAX_LEN)],
    [[-MAX_VAL], range(MAX_LEN)],
    [[MAX_VAL], range(MAX_LEN)],
    [range(MAX_LEN - 1), [500]],
    [Array(MAX_LEN).fill(1), Array(MAX_LEN).fill(2)],
    [range(MAX_LEN).map((i) => 2 * i), range(MAX_LEN).map((i) => 2 * i + 1)],
  ];

  const r = rng(4);
  const randomArray = (len: number, span: number) => sorted(Array.from({ length: len }, () => r.int(-span, span)));
  const random: Args[] = range(300).map((k) => {
    const maxLen = k < 150 ? 8 : MAX_LEN; // half tiny, half large
    let m = r.int(0, maxLen);
    const n = r.int(0, maxLen);
    if (m + n === 0) m = 1;
    const span = r.int(0, 1) ? 10 : MAX_VAL; // small span -> many duplicates
    return [randomArray(m, span), randomArray(n, span)];
  });

  return [...handwritten, ...random];
}

const judge: Judge<Args, number> = {
  fn: 'findMedianSortedArrays',
  params: ['nums1', 'nums2'],
  validate,
  reference,
  equals: (actual, expected) => typeof actual === 'number' && Math.abs(actual - expected) <= EPS,
  format: (v) => (typeof v === 'number' ? v.toFixed(5) : JSON.stringify(v) ?? String(v)),
  hidden,
};

export default judge;
