// Judge for https://leetcode.com/problems/stone-removal-game
// Contains a reference solution: don't read it if you want to stay unspoiled.
import type { Judge } from '../../runtime/types.ts';

type Args = [n: number];

const MIN_N = 1;
const MAX_N = 50;

function validate(n: number): string | null {
  if (!Number.isInteger(n)) return 'n must be an integer';
  if (n < MIN_N || n > MAX_N) return `${MIN_N} <= n <= ${MAX_N}`;
  return null;
}

// Direct simulation of the game.
function reference(n: number): boolean {
  let take = 10;
  let aliceTurn = true;
  while (n >= take && take > 0) {
    n -= take;
    take--;
    aliceTurn = !aliceTurn;
  }
  return !aliceTurn; // the player to move cannot, so the other one wins
}

function hidden(): Args[] {
  const examples: Args[] = [[12], [1]];
  // The whole input domain is 50 values: enumerate it.
  const all = Array.from({ length: MAX_N - MIN_N + 1 }, (_, i): Args => [MIN_N + i]);
  return [...examples, ...all];
}

const judge: Judge<Args, boolean> = {
  fn: 'canAliceWin',
  params: ['n'],
  validate,
  reference,
  hidden,
};

export default judge;
