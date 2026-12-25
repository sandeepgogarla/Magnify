export const colors = {
  background: '#04060C',
  /** Hairlines and scale ticks. */
  line: '#1C2644',
  lineStrong: '#3D4E7C',
  text: '#EAF1FF',
  textDim: '#8D9CC0',
  cyan: '#4FE8FF',
  blue: '#5C8DFF',
  violet: '#A97BFF',
  /** Reserved for simulated data, so it can't be mistaken for a measurement even in a cropped screenshot. */
  simulation: '#FFB84D',
  fault: '#FF6B81',
};

/** PostScript names of the fonts that app.json embeds. Digits, + and − all share one width in Oxanium. */
export const fonts = {
  numeral: 'Oxanium-ExtraLight',
  body: 'Oxanium-Regular',
  label: 'Oxanium-Medium',
};
