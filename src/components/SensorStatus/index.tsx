import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { useSensorStore } from '../../store/sensorStore';
import { colors } from '../../theme';
import type { SensorStatus as Status } from '../../types/sensor';
import { AppText } from '../AppText';

const APPEARANCE: Record<Status, { label: string; color: string }> = {
  idle: { label: 'SENSOR OFF', color: colors.textDim },
  starting: { label: 'STARTING SENSOR', color: colors.textDim },
  active: { label: 'SENSOR ACTIVE', color: colors.cyan },
  stalled: { label: 'NO SIGNAL', color: colors.fault },
  paused: { label: 'PAUSED', color: colors.textDim },
  failed: { label: 'SENSOR ERROR', color: colors.fault },
};
const SIMULATED = { label: 'SIMULATED', color: colors.simulation };

/** What the sensor is doing right now. The light breathes only while readings are arriving. */
export function SensorStatus() {
  const status = useSensorStore((state) => state.status);
  const simulated = useSensorStore((state) => state.source === 'simulation');
  const { label, color } = simulated && status === 'active' ? SIMULATED : APPEARANCE[status];

  const opacity = useSharedValue(1);
  const live = status === 'active';
  useEffect(() => {
    opacity.set(
      live
        ? withRepeat(withTiming(0.35, { duration: 1100 }), -1, true, undefined, ReduceMotion.System)
        : withTiming(1)
    );
  }, [live, opacity]);
  const breathing = useAnimatedStyle(() => ({ opacity: opacity.get() }));

  return (
    <View style={styles.status} accessible accessibilityLabel={`Sensor status: ${label.toLowerCase()}`}>
      <Animated.View
        style={[styles.light, { backgroundColor: color, boxShadow: `0 0 8px ${color}` }, breathing]}
      />
      <AppText variant="label" style={{ color }}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  status: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  light: { width: 6, height: 6, borderRadius: 3 },
});
