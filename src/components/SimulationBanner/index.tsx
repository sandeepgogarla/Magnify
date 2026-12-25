import { StyleSheet, View } from 'react-native';

import { useSensorStore } from '../../store/sensorStore';
import { colors } from '../../theme';
import { AppText } from '../AppText';

/** Belongs on every screen that can show readings. */
export function SimulationBanner() {
  const simulated = useSensorStore((state) => state.source === 'simulation');
  if (!simulated) {
    return null;
  }
  return (
    <View style={styles.banner} accessible accessibilityRole="alert">
      <AppText variant="label" style={styles.text}>
        SIMULATION: THESE ARE NOT MEASUREMENTS
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: { backgroundColor: colors.simulation, paddingVertical: 7, alignItems: 'center' },
  text: { color: colors.background, letterSpacing: 1.2 },
});
