import { Linking, Pressable, StyleSheet, View } from 'react-native';

import { magnetometer } from '../../services/MagnetometerService';
import { useSensorStore } from '../../store/sensorStore';
import { colors } from '../../theme';
import type { SensorError } from '../../types/sensor';
import { AppText } from '../AppText';

interface Notice {
  title: string;
  body: string;
  action?: { label: string; onPress: () => void };
}

const restart = () => magnetometer.start();

function describe(error: SensorError | null): Notice {
  switch (error?.code) {
    case 'unavailable':
      return {
        title: 'No magnetometer',
        body: 'This device doesn’t have a magnetometer, so there is nothing for MAGNIFY to measure with.',
      };
    case 'not-authorized':
      return {
        title: 'Motion access is off',
        body: 'iOS isn’t letting MAGNIFY read the magnetometer. Turn on Motion & Fitness for MAGNIFY in Settings, then come back.',
        action: { label: 'OPEN SETTINGS', onPress: () => Linking.openSettings() },
      };
    case 'expo-go':
      return {
        title: 'This is Expo Go',
        body: 'Expo Go can’t read the magnetometer for MAGNIFY. Connect this iPhone to your Mac, run “npx expo run:ios --device” in the project folder, and open the MAGNIFY app that it installs.',
      };
    case 'module-missing':
      return {
        title: 'Sensor module missing',
        body: 'This copy of MAGNIFY was built without its sensor module. Build it again with “npx expo run:ios --device”.',
      };
    case 'unknown':
      return {
        title: 'The sensor reported a problem',
        body: error.message,
        action: { label: 'TRY AGAIN', onPress: restart },
      };
    case undefined:
      return {
        title: 'No signal',
        body: 'The magnetometer is on but has stopped sending readings.',
        action: { label: 'RESTART SENSOR', onPress: restart },
      };
  }
}

/** Takes the readout's place when there is nothing to read: says why, and what to do about it. */
export function SensorNotice() {
  const { title, body, action } = describe(useSensorStore((state) => state.error));
  return (
    <View style={styles.notice}>
      <AppText style={styles.title} accessibilityRole="header">
        {title}
      </AppText>
      <AppText>{body}</AppText>
      {action && (
        <Pressable
          accessibilityRole="button"
          onPress={action.onPress}
          style={({ pressed }) => [styles.action, pressed && styles.pressed]}
        >
          <AppText variant="label" style={styles.actionLabel}>
            {action.label}
          </AppText>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  notice: { gap: 12, maxWidth: 420 },
  title: { fontSize: 26, lineHeight: 32, color: colors.text },
  action: {
    alignSelf: 'flex-start',
    marginTop: 12,
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 20,
    borderWidth: 1,
    borderColor: colors.cyan,
  },
  actionLabel: { color: colors.cyan },
  pressed: { opacity: 0.6 },
});
