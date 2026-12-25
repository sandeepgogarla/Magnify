const MINUS = '\u2212';

/** One decimal, or none from 1000 µT up, so a reading never needs more than four digits. */
export function formatField(microtesla: number): string {
  const size = Math.abs(microtesla);
  const digits = size < 999.95 ? size.toFixed(1) : size.toFixed(0);
  return microtesla < 0 && Number(digits) !== 0 ? MINUS + digits : digits;
}

/** For components, where the sign is the direction: always shown, except for a reading that rounds to zero. */
export function formatComponent(microtesla: number): string {
  const text = formatField(microtesla);
  return microtesla > 0 && Number(text) !== 0 ? `+${text}` : text;
}
