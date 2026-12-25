import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useSensorStore } from '../../store/sensorStore';
import { colors, fonts } from '../../theme';
import { AppText } from '../AppText';
import { AxisRow } from './AxisRow';
import { formatField } from './fieldFormat';
import { INITIAL_RANGE, nextRange } from './fieldRange';
import { FieldScale } from './FieldScale';

// Four digits and a decimal point in Oxanium ExtraLight, as a multiple of the font size.
const WIDEST_READING = 4 * 0.578 + 0.249;
const UNIT_WIDTH = 44;

/** The live raw reading: total field on an auto-ranging scale, and its three components on the same range. */
export function SensorReadout({ width }: { width: number }) {
  const reading = useSensorStore((state) => state.reading);
  const simulated = useSensorStore((state) => state.source === 'simulation');

  const [range, setRange] = useState(INITIAL_RANGE);
  const fittingRange = reading ? nextRange(range, reading.magnitude) : range;
  if (fittingRange !== range) {
    setRange(fittingRange);
  }

  const color = (measured: string) => (simulated ? colors.simulation : measured);
  const numeralSize = Math.min(132, (width - UNIT_WIDTH) / WIDEST_READING);

  return (
    <View style={styles.readout}>
      <View>
        <View
          accessible
          accessibilityLabel={
            reading
              ? `Total magnetic field, ${formatField(reading.magnitude)} microtesla`
              : 'Total magnetic field, no reading'
          }
        >
          <AppText variant="label">TOTAL FIELD</AppText>
          <View style={styles.total}>
            {/* Sized to fill the width already, so it ignores the system text size. */}
            <Text
              allowFontScaling={false}
              style={[
                styles.numeral,
                { fontSize: numeralSize, lineHeight: numeralSize },
                !reading && styles.empty,
              ]}
            >
              {reading ? formatField(reading.magnitude) : '–'}
            </Text>
            <Text allowFontScaling={false} style={[styles.unit, { color: color(colors.cyan) }]}>
              µT
            </Text>
          </View>
        </View>
        <FieldScale
          magnitude={reading?.magnitude ?? null}
          range={range}
          width={width}
          color={color(colors.cyan)}
        />
      </View>

      <View style={styles.axes}>
        <View style={styles.axesCaption}>
          <AppText variant="label">BY AXIS</AppText>
          <AppText variant="label">±{range} µT</AppText>
        </View>
        <AxisRow
          axis="X"
          direction="toward right edge"
          value={reading?.x ?? null}
          range={range}
          color={color(colors.cyan)}
        />
        <AxisRow
          axis="Y"
          direction="toward top edge"
          value={reading?.y ?? null}
          range={range}
          color={color(colors.blue)}
        />
        <AxisRow
          axis="Z"
          direction="out of the screen"
          value={reading?.z ?? null}
          range={range}
          color={color(colors.violet)}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  readout: { gap: 32 },
  total: { flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'baseline' },
  numeral: { fontFamily: fonts.numeral, color: colors.text },
  unit: { fontFamily: fonts.body, fontSize: 26, width: UNIT_WIDTH, textAlign: 'right' },
  empty: { color: colors.lineStrong },
  axes: { gap: 14 },
  axesCaption: { flexDirection: 'row', justifyContent: 'space-between' },
});
