import { fieldMagnitude } from '../magneticCalculations';

describe('fieldMagnitude', () => {
  it('is √(x² + y² + z²)', () => {
    expect(fieldMagnitude({ x: 2, y: 3, z: 6 })).toBe(7);
  });

  it('does not depend on the direction of the field', () => {
    expect(fieldMagnitude({ x: -2, y: 3, z: -6 })).toBe(7);
    expect(fieldMagnitude({ x: 0, y: 0, z: -48.2 })).toBe(48.2);
  });

  it('is zero only without a field', () => {
    expect(fieldMagnitude({ x: 0, y: 0, z: 0 })).toBe(0);
  });
});
