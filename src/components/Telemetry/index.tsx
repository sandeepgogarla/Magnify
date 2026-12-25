import { StyleSheet, View } from 'react-native';
import { useShallow } from 'zustand/react/shallow';

import { useSensorStore } from '../../store/sensorStore';
import { colors } from '../../theme';
import { AppText } from '../AppText';

/** Where the numbers come from and how fast. These come from the samples themselves, not from what was requested. */
export function Telemetry() {
  const { source, sampleRateHz, sampleCount } = useSensorStore(
    useShallow(({ source, sampleRateHz, sampleCount }) => ({ source, sampleRateHz, sampleCount }))
  );
  return (
    <View style={styles.row}>
      <Item wide label="SOURCE" value={source === 'device' ? 'Core Motion' : 'Simulated'} />
      <Item label="RATE" value={sampleRateHz === null ? '–' : `${sampleRateHz.toFixed(0)} Hz`} />
      <Item label="SAMPLES" value={sampleCount.toLocaleString()} />
    </View>
  );
}

function Item({ label, value, wide }: { label: string; value: string; wide?: boolean }) {
  return (
    <View style={wide ? styles.wideItem : styles.item} accessible accessibilityLabel={`${label.toLowerCase()}: ${value}`}>
      <AppText variant="label" style={styles.label}>
        {label}
      </AppText>
      <AppText style={styles.value}>{value}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', borderTopWidth: 1, borderColor: colors.line, paddingTop: 12 },
  item: { flex: 1 },
  wideItem: { flex: 1.5 },
  label: { fontSize: 10 },
  value: { color: colors.text },
});
