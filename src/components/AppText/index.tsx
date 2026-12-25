import { StyleSheet, Text, type TextProps } from 'react-native';

import { colors, fonts } from '../../theme';

type Variant = 'body' | 'label' | 'value';

/** `label` is for short uppercase captions; write the text itself in uppercase. */
export function AppText({ variant = 'body', style, ...props }: TextProps & { variant?: Variant }) {
  return <Text maxFontSizeMultiplier={1.3} {...props} style={[styles[variant], style]} />;
}

const styles = StyleSheet.create({
  body: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: colors.textDim },
  label: { fontFamily: fonts.label, fontSize: 11, letterSpacing: 1.8, color: colors.textDim },
  value: { fontFamily: fonts.body, fontSize: 20, color: colors.text },
});
