import type { MagneticVector, SensorError } from '../../types/sensor';

export interface Sample extends MagneticVector {
  /** Milliseconds on the source's own steady clock. */
  timestamp: number;
}

export interface SourceCallbacks {
  onSample(sample: Sample): void;
  /** The source cannot deliver, or can no longer deliver, samples. */
  onError(error: SensorError): void;
}

export interface MagnetometerSource {
  /** Never throws: every failure, including a failure to start, goes to `onError`. */
  start(intervalMs: number, callbacks: SourceCallbacks): void;
  stop(): void;
}
