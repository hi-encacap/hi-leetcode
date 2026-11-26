// Wrong on purpose: ignores nums2.
export function findMedianSortedArrays(nums1: number[], _nums2: number[]): number {
  return nums1[0] ?? 0;
}
