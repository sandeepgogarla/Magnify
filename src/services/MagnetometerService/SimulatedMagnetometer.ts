import type { MagneticVector } from '../../types/sensor';
import type { MagnetometerSource, SourceCallbacks } from './MagnetometerSource';

const BACKGROUND: MagneticVector = { x: 17, y: -21, z: -39 };
const NOISE_UT = 0.3;
const PASS_PERIOD_S = 14;

function gaussian() {
  return Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
}

/** A steady background, sensor noise, and a small magnet that swings past the phone every 14 seconds. */
function simulatedField(seconds: number): MagneticVector {
  // Point dipole along y, moving on a line 5 cm above the sensor: B = (µ₀/4π)·(3(m·r̂)r̂ − m)/r³
  const phase = ((seconds % PASS_PERIOD_S) / PASS_PERIOD_S) * 2 - 1;
  const [rx, ry, rz] = [phase * 0.6, 0.02, -0.05];
  const r = Math.hypot(rx, ry, rz);
  const scale = (0.1 * 0.12) / r ** 3; // µ₀/4π in µT·m³/(A·m²), times the moment in A·m²
  const along = (3 * ry) / r ** 2;
  return {
    x: BACKGROUND.x + scale * along * rx + NOISE_UT * gaussian(),
    y: BACKGROUND.y + scale * (along * ry - 1) + NOISE_UT * gaussian(),
    z: BACKGROUND.z + scale * along * rz + NOISE_UT * gaussian(),
  };
}

/** Invented readings for working on the app without an iPhone. Never part of a production build. */
export class SimulatedMagnetometer implements MagnetometerSource {
  private timer?: ReturnType<typeof setInterval>;

  start(intervalMs: number, { onSample }: SourceCallbacks) {
    const startedAt = performance.now();
    this.timer = setInterval(() => {
      const timestamp = performance.now();
      onSample({ ...simulatedField((timestamp - startedAt) / 1000), timestamp });
    }, intervalMs);
  }

  stop() {
    clearInterval(this.timer);
  }
}
