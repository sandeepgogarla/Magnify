import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { colors } from '../../theme';
import { AppText } from '../AppText';
import { useLevel } from './useLevel';

const DIVISIONS = 40;

interface FieldScaleProps {
  /** `null` parks the needle at zero. */
  magnitude: number | null;
  range: number;
  width: number;
  color: string;
}

/** The ruler under the total field: zero to full scale, with a needle at the reading. */
export function FieldScale({ magnitude, range, width, color }: FieldScaleProps) {
  const level = useLevel((magnitude ?? 0) / range);
  const needle = useAnimatedStyle(() => ({ transform: [{ translateX: level.get() * width }] }));
  const fill = useAnimatedStyle(() => ({ transform: [{ scaleX: level.get() }] }));

  return (
    <View>
      <View style={styles.scale}>
        <Ticks />
        <Animated.View style={[styles.fill, { backgroundColor: color }, fill]} />
        {magnitude !== null && (
          <Animated.View
            style={[styles.needle, { backgroundColor: color, boxShadow: `0 0 12px ${color}` }, needle]}
          />
        )}
      </View>
      <View style={styles.numbers}>
        <AppText variant="label" style={styles.number}>
          0
        </AppText>
        <AppText variant="label" style={[styles.number, styles.half]}>
          {range / 2}
        </AppText>
        <AppText variant="label" style={[styles.number, styles.full]}>
          {range} µT
        </AppText>
      </View>
    </View>
  );
}

const Ticks = memo(function Ticks() {
  return Array.from({ length: DIVISIONS + 1 }, (_, i) => (
    <View
      key={i}
      style={[
        styles.tick,
        { left: `${(i / DIVISIONS) * 100}%` },
        i % 5 === 0 && styles.midTick,
        i % 20 === 0 && styles.majorTick,
      ]}
    />
  ));
});

const styles = StyleSheet.create({
  scale: { height: 24, borderTopWidth: 1, borderColor: colors.lineStrong },
  tick: { position: 'absolute', top: 0, width: 1, height: 6, backgroundColor: colors.line },
  midTick: { height: 10, backgroundColor: colors.lineStrong },
  majorTick: { height: 16 },
  fill: {
    position: 'absolute',
    top: -2,
    left: 0,
    right: 0,
    height: 3,
    transformOrigin: 'left',
  },
  needle: { position: 'absolute', top: -8, left: -1, width: 2, height: 26, borderRadius: 1 },
  // Equal columns keep the middle number under the middle tick, however long the last one gets.
  numbers: { flexDirection: 'row' },
  number: { flex: 1 },
  half: { textAlign: 'center' },
  full: { textAlign: 'right' },
});
