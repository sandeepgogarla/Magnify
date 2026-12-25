import { useEffect } from 'react';
import { AppState } from 'react-native';

import { magnetometer } from '../services/MagnetometerService';

/** Runs the magnetometer while the calling screen is mounted and the app is in the foreground. */
export function useMagnetometer() {
  useEffect(() => {
    magnetometer.start();
    const subscription = AppState.addEventListener('change', (state) => {
      // `inactive` (Control Center, an incoming call) leaves the screen visible, so measuring goes on.
      if (state === 'background') {
        magnetometer.pause();
      } else if (state === 'active') {
        magnetometer.resume();
      }
    });
    return () => {
      subscription.remove();
      magnetometer.stop();
    };
  }, []);
}
