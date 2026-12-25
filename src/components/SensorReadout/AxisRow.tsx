import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { colors } from '../../theme';
import { AppText } from '../AppText';
import { formatComponent } from './fieldFormat';
import { useLevel } from './useLevel';

interface AxisRowProps {
  axis: 'X' | 'Y' | 'Z';
  /** Which way is positive, relative to the phone. */
  direction: string;
  value: number | null;
  range: number;
  color: string;
}

/** One field component: its value, and a bar that grows from zero toward the positive or negative side. */
export function AxisRow({ axis, direction, value, range, color }: AxisRowProps) {
  const level = useLevel((value ?? 0) / range);
  // The bar starts at the centre line, so a negative scale mirrors it to the left.
  const bar = useAnimatedStyle(() => ({ transform: [{ scaleX: level.get() }] }));

  return (
    <View
      accessible
      accessibilityLabel={
        value === null
          ? `${axis} axis, no reading`
          : `${axis} axis, positive ${direction}: ${formatComponent(value)} microtesla`
      }
    >
      <View style={styles.caption}>
        <AppText variant="value" style={{ color }}>
          {axis}
        </AppText>
        <AppText style={styles.direction}>+ {direction}</AppText>
        <AppText variant="value" style={value === null && styles.empty}>
          {value === null ? '–' : formatComponent(value)}
          <AppText style={styles.unit}> µT</AppText>
        </AppText>
      </View>
      <View style={styles.track}>
        <View style={styles.rail} />
        <Animated.View style={[styles.bar, { backgroundColor: color }, bar]} />
        <View style={styles.zero} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  caption: { flexDirection: 'row', alignItems: 'baseline', gap: 10 },
  direction: { flex: 1, fontSize: 13 },
  empty: { color: colors.lineStrong },
  unit: { fontSize: 13 },
  track: { height: 13, justifyContent: 'center' },
  rail: { height: 1, backgroundColor: colors.line },
  bar: {
    position: 'absolute',
    left: '50%',
    width: '50%',
    height: 3,
    transformOrigin: 'left',
  },
  zero: { position: 'absolute', left: '50%', width: 1, height: 9, backgroundColor: colors.textDim },
});
