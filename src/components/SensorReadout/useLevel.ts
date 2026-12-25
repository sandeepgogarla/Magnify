import { useEffect } from 'react';
import { Easing, useSharedValue, withTiming } from 'react-native-reanimated';

/** Glides an indicator to each new value over the 100 ms until the next one arrives. Only the needle glides: digits never do. */
export function useLevel(target: number) {
  const level = useSharedValue(0);
  useEffect(() => {
    level.set(withTiming(target, { duration: 100, easing: Easing.linear }));
  }, [level, target]);
  return level;
}
