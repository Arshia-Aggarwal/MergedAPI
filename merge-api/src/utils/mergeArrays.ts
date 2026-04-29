/**
 * Merges two pre-sorted integer arrays into one sorted array.
 * Implements the classic two-pointer merge from merge-sort in O(n + m) time,
 * O(n + m) space, with zero auxiliary allocations beyond the output buffer.
 *
 * @param left  Sorted array of integers (ascending)
 * @param right Sorted array of integers (ascending)
 * @returns     New sorted array containing all elements from both inputs
 */
export function mergeSortedArrays(left: number[], right: number[]): number[] {
  const totalLen = left.length + right.length;
  const output = new Array<number>(totalLen);

  let i = 0;
  let j = 0;
  let k = 0;

  while (i < left.length && j < right.length) {
    if (left[i] <= right[j]) {
      output[k++] = left[i++];
    } else {
      output[k++] = right[j++];
    }
  }

  while (i < left.length) output[k++] = left[i++];
  while (j < right.length) output[k++] = right[j++];

  return output;
}

/**
 * Validates that an integer array is sorted in non-decreasing order.
 * Returns false on first violation, avoiding unnecessary full traversal.
 */
export function isNonDecreasing(arr: number[]): boolean {
  for (let i = 1; i < arr.length; i++) {
    if (arr[i] < arr[i - 1]) return false;
  }
  return true;
}
