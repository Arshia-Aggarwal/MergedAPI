import { mergeSortedArrays, isNonDecreasing } from '../src/utils/mergeArrays';

describe('mergeSortedArrays', () => {
  it('merges two non-empty arrays correctly', () => {
    expect(mergeSortedArrays([1, 3, 5], [2, 4, 6])).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it('handles duplicates across arrays', () => {
    expect(mergeSortedArrays([1, 2, 2], [2, 3])).toEqual([1, 2, 2, 2, 3]);
  });

  it('returns the non-empty array when the other is empty', () => {
    expect(mergeSortedArrays([], [1, 2, 3])).toEqual([1, 2, 3]);
    expect(mergeSortedArrays([7, 8], [])).toEqual([7, 8]);
  });

  it('returns empty array when both inputs are empty', () => {
    expect(mergeSortedArrays([], [])).toEqual([]);
  });

  it('handles negative integers', () => {
    expect(mergeSortedArrays([-5, -1, 0], [-3, 2])).toEqual([-5, -3, -1, 0, 2]);
  });

  it('handles arrays of equal values', () => {
    expect(mergeSortedArrays([4, 4, 4], [4, 4])).toEqual([4, 4, 4, 4, 4]);
  });

  it('handles single-element arrays', () => {
    expect(mergeSortedArrays([1], [2])).toEqual([1, 2]);
    expect(mergeSortedArrays([3], [1])).toEqual([1, 3]);
  });

  it('produces a result whose length equals sum of input lengths', () => {
    const a = [1, 3, 5, 7, 9];
    const b = [2, 4, 6, 8, 10];
    const result = mergeSortedArrays(a, b);
    expect(result).toHaveLength(a.length + b.length);
  });

  it('produces a non-decreasing result for large random-ish inputs', () => {
    const a = Array.from({ length: 500 }, (_, i) => i * 2);
    const b = Array.from({ length: 500 }, (_, i) => i * 2 + 1);
    const result = mergeSortedArrays(a, b);
    expect(isNonDecreasing(result)).toBe(true);
  });
});

describe('isNonDecreasing', () => {
  it('returns true for empty array', () => expect(isNonDecreasing([])).toBe(true));
  it('returns true for single element', () => expect(isNonDecreasing([1])).toBe(true));
  it('returns true for sorted array', () => expect(isNonDecreasing([1, 1, 2, 3])).toBe(true));
  it('returns false for unsorted array', () => expect(isNonDecreasing([1, 3, 2])).toBe(false));
});
