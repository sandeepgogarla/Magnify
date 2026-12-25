import { NativeModule, requireOptionalNativeModule } from 'expo';

/** One raw Core Motion sample. */
export interface NativeReading {
  /** Field along the phone's own axes, in microtesla (µT). */
  x: number;
  y: number;
  z: number;
  /** Seconds since the device booted (`CMLogItem.timestamp`). */
  timestamp: number;
}

export interface NativeSensorError {
  code: string;
  message: string;
}

type MagnifyMagnetometerEvents = {
  onReading: (reading: NativeReading) => void;
  onError: (error: NativeSensorError) => void;
};

declare class MagnifyMagnetometerModule extends NativeModule<MagnifyMagnetometerEvents> {
  /** Rejects with the code `ERR_MAGNETOMETER_UNAVAILABLE` when the device has no magnetometer. */
  startAsync(intervalMs: number): Promise<void>;
  stopAsync(): Promise<void>;
}

/** `null` when the running app was built without this module, as in Expo Go. */
export default requireOptionalNativeModule<MagnifyMagnetometerModule>('MagnifyMagnetometer');
