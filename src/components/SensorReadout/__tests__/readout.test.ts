import { formatComponent, formatField } from '../fieldFormat';
import { nextRange } from '../fieldRange';

describe('formatField', () => {
  it.each([
    [48.26, '48.3'],
    [0, '0.0'],
    [999.94, '999.9'],
    [999.96, '1000'],
    [4911.7, '4912'],
  ])('shows %p as %p', (value, text) => expect(formatField(value)).toBe(text));
});

describe('formatComponent', () => {
  it.each([
    [17.2, '+17.2'],
    [-21.04, '\u221221.0'],
    [-1500.2, '\u22121500'],
    [0.04, '0.0'],
    [-0.04, '0.0'],
  ])('shows %p as %p', (value, text) => expect(formatComponent(value)).toBe(text));
});

describe('nextRange', () => {
  it('goes up as soon as a reading leaves the scale', () => {
    expect(nextRange(100, 100)).toBe(100);
    expect(nextRange(100, 100.1)).toBe(200);
    expect(nextRange(50, 1800)).toBe(2000);
  });

  it('comes down only when the reading is well inside a smaller scale', () => {
    expect(nextRange(200, 95)).toBe(200);
    expect(nextRange(200, 79)).toBe(100);
    expect(nextRange(2000, 30)).toBe(50);
  });

  it('settles instead of flickering when a reading hovers at a limit', () => {
    let range = 100;
    const seen = new Set<number>();
    for (const magnitude of [99, 101, 98, 102, 97, 100]) {
      range = nextRange(range, magnitude);
      seen.add(range);
    }
    expect([...seen]).toEqual([100, 200]);
    expect(range).toBe(200);
  });

  it('tops out instead of failing on an extreme field', () => {
    expect(nextRange(10000, 12500)).toBe(10000);
  });
});
