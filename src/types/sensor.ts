/** Magnetic field along the iPhone's own axes, in microtesla (µT): x to the right, y to the top, z out of the screen. */
export interface MagneticVector {
  x: number;
  y: number;
  z: number;
}

/** `simulation` exists in development builds only and must be labelled wherever its values appear. */
export type SensorSource = 'device' | 'simulation';

/** One raw, unfiltered measurement. The source travels with the values so the two kinds can never be mixed up. */
export interface MagneticReading extends MagneticVector {
  /** Total field, √(x² + y² + z²), in µT. */
  magnitude: number;
  /** Milliseconds on the sensor's clock. Only differences between timestamps are meaningful. */
  timestamp: number;
  source: SensorSource;
}

export type SensorStatus =
  | 'idle'
  /** Updates were requested; nothing has arrived yet. */
  | 'starting'
  | 'active'
  /** Updates are on, but the sensor has gone quiet. */
  | 'stalled'
  /** Stopped because the app is in the background. */
  | 'paused'
  | 'failed';

export type SensorErrorCode =
  /** The app was opened in Expo Go, which can't contain our native module. */
  | 'expo-go'
  /** The running app was built without the native module. */
  | 'module-missing'
  /** This device has no magnetometer, as in the iOS Simulator. */
  | 'unavailable'
  | 'not-authorized'
  | 'unknown';

export interface SensorError {
  code: SensorErrorCode;
  message: string;
}
