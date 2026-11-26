// https://leetcode.com/problems/median-of-two-sorted-arrays
// Remove `export` when pasting into LeetCode.
export function findMedianSortedArrays(
    nums1: number[],
    nums2: number[],
): number {
    const m = nums1.length;
    const n = nums2.length;

    if (m > n) {
        return findMedianSortedArrays(nums2, nums1);
    }

    const half = Math.floor((m + n + 1) / 2);

    let low = 0;
    let high = m;

    while (low <= high) {
        const i = Math.floor((low + high) / 2);
        const j = half - i;
        const left1 = nums1[i - 1] ?? -Infinity;
        const right1 = nums1[i] ?? Infinity;
        const left2 = nums2[j - 1] ?? -Infinity;
        const right2 = nums2[j] ?? Infinity;

        if (left1 > right2) {
            high = i - 1;
        } else if (left2 > right1) {
            low = i + 1;
        } else {
            if ((n + m) % 2 === 0) {
                return (Math.max(left1, left2) + Math.min(right1, right2)) / 2;
            }

            return Math.max(left1, left2);
        }
    }

    throw new Error("Hmm....");
}
