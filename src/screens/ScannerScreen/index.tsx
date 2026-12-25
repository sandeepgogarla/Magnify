import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '../../components/AppText';
import { SensorNotice } from '../../components/SensorNotice';
import { SensorReadout } from '../../components/SensorReadout';
import { SensorStatus } from '../../components/SensorStatus';
import { SimulationBanner } from '../../components/SimulationBanner';
import { SimulationSwitch } from '../../components/SimulationSwitch';
import { Telemetry } from '../../components/Telemetry';
import { useMagnetometer } from '../../hooks/useMagnetometer';
import { useSensorStore } from '../../store/sensorStore';
import { colors } from '../../theme';

const MARGIN = 24;

/** Live, unprocessed magnetometer readings. */
export function ScannerScreen() {
  useMagnetometer();
  const hasSignal = useSensorStore(({ status }) => status !== 'failed' && status !== 'stalled');
  const simulated = useSensorStore(({ source }) => source === 'simulation');
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <AppText variant="label" style={styles.wordmark} accessibilityRole="header">
          MAGNIFY
        </AppText>
        <SensorStatus />
      </View>
      <SimulationBanner />

      {/* Scrolls only when large text or a small screen leaves too little room. */}
      <ScrollView alwaysBounceVertical={false} contentContainerStyle={styles.content}>
        <View style={styles.main}>
          {hasSignal ? <SensorReadout width={width - 2 * MARGIN} /> : <SensorNotice />}
        </View>
        {hasSignal && (
          <View style={styles.footer}>
            <Telemetry />
            <AppText style={styles.footnote}>
              {simulated
                ? 'Invented values for development. No sensor is being read.'
                : 'Raw values: Earth’s field plus the iPhone’s own magnetism.'}
            </AppText>
          </View>
        )}
      </ScrollView>
      <View style={{ paddingBottom: insets.bottom }}>
        <SimulationSwitch />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: MARGIN,
    height: 48,
  },
  wordmark: { fontSize: 15, letterSpacing: 5, color: colors.text },
  content: { flexGrow: 1, paddingHorizontal: MARGIN, paddingVertical: 16, gap: 28 },
  main: { flexGrow: 1, justifyContent: 'center' },
  footer: { gap: 12 },
  footnote: { fontSize: 13, lineHeight: 19 },
});
