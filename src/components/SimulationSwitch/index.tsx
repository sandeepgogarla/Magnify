import { Pressable, StyleSheet } from 'react-native';

import { magnetometer } from '../../services/MagnetometerService';
import { useSensorStore } from '../../store/sensorStore';
import { colors } from '../../theme';
import { AppText } from '../AppText';

/** Development builds only: works on the app without an iPhone's sensor, e.g. in the iOS Simulator. */
export function SimulationSwitch() {
  const simulated = useSensorStore((state) => state.source === 'simulation');
  if (!__DEV__) {
    return null;
  }
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => magnetometer.setSimulated(!simulated)}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <AppText variant="label" style={styles.label}>
        {simulated ? 'DEV: USE THE REAL SENSOR' : 'DEV: SIMULATE A FIELD'}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { minHeight: 44, justifyContent: 'center', alignItems: 'center' },
  label: { color: colors.simulation, fontSize: 10 },
  pressed: { opacity: 0.6 },
});
