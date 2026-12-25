/** Full-scale values in the 1-2-5 sequence that laboratory meters use, in µT. */
const RANGES = [50, 100, 200, 500, 1000, 2000, 5000, 10000] as const;

export const INITIAL_RANGE: number = RANGES[1];

/**
 * Picks the full-scale value for a reading. It goes up as soon as the reading would leave the scale, and only comes
 * down once the reading is well inside a smaller one, so a field hovering near a limit doesn't make the scale flicker.
 */
export function nextRange(current: number, magnitude: number): number {
  const fits = (range: number) => magnitude <= (range < current ? range * 0.8 : range);
  return RANGES.find(fits) ?? RANGES[RANGES.length - 1]!;
}
