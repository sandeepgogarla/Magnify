import type { MagneticVector } from '../types/sensor';

/** Total field magnitude, B = √(x² + y² + z²), in the unit of its components. */
export function fieldMagnitude({ x, y, z }: MagneticVector): number {
  return Math.sqrt(x * x + y * y + z * z);
}
