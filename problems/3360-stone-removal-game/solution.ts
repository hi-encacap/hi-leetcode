// https://leetcode.com/problems/stone-removal-game
// Remove `export` when pasting into LeetCode.
export function canAliceWin(n: number): boolean {
    let remaining = n;

    for (let i = 0; i <= 10; i++) {
        remaining -= 10 - i;

        if (remaining < 0) {
            return i % 2 === 1;
        }
    }

    return true;
}
