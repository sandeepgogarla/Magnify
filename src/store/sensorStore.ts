import { create } from 'zustand';

import type { MagneticReading, SensorError, SensorSource, SensorStatus } from '../types/sensor';

export interface SensorState {
  source: SensorSource;
  status: SensorStatus;
  /** Set only while `status` is `failed`. */
  error: SensorError | null;
  /** The latest reading, refreshed at display rate. `null` unless the sensor is delivering right now. */
  reading: MagneticReading | null;
  /** Delivery rate measured from sensor timestamps, or `null` until there is enough data to tell. */
  sampleRateHz: number | null;
  /** Samples received since the sensor was last started. */
  sampleCount: number;
}

/** Written by `MagnetometerService`; screens only read it. */
export const useSensorStore = create<SensorState>()(() => ({
  source: 'device',
  status: 'idle',
  error: null,
  reading: null,
  sampleRateHz: null,
  sampleCount: 0,
}));
