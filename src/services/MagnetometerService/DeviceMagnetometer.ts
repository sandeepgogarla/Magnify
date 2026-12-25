import { isRunningInExpoGo, type EventSubscription } from 'expo';

import NativeMagnetometer from '../../../modules/magnify-magnetometer';
import type { SensorError, SensorErrorCode } from '../../types/sensor';
import type { MagnetometerSource, SourceCallbacks } from './MagnetometerSource';

const ERROR_CODES: Record<string, SensorErrorCode> = {
  ERR_MAGNETOMETER_UNAVAILABLE: 'unavailable',
  ERR_MOTION_NOT_AUTHORIZED: 'not-authorized',
};

function toSensorError({ code, message }: { code?: string; message: string }): SensorError {
  return { code: ERROR_CODES[code ?? ''] ?? 'unknown', message };
}

/** The iPhone's magnetometer, read through Core Motion by the native module. */
export class DeviceMagnetometer implements MagnetometerSource {
  private subscriptions: EventSubscription[] = [];

  start(intervalMs: number, { onSample, onError }: SourceCallbacks) {
    if (!NativeMagnetometer) {
      onError({
        code: isRunningInExpoGo() ? 'expo-go' : 'module-missing',
        message: 'The native magnetometer module is not in this app',
      });
      return;
    }
    this.subscriptions = [
      NativeMagnetometer.addListener('onReading', ({ x, y, z, timestamp }) =>
        onSample({ x, y, z, timestamp: timestamp * 1000 })
      ),
      NativeMagnetometer.addListener('onError', (error) => onError(toSensorError(error))),
    ];
    NativeMagnetometer.startAsync(intervalMs).catch((error) => onError(toSensorError(error)));
  }

  stop() {
    this.subscriptions.forEach((subscription) => subscription.remove());
    this.subscriptions = [];
    NativeMagnetometer?.stopAsync();
  }
}
