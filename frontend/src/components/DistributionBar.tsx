import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

import { capitalize, colors, fonts, radius, spacing } from '../theme';

interface Props {
  label: string;
  count: number;
  max: number;
  index: number;
}

/** A distribution row: label, animated black bar (0 -> target width), count. */
export function DistributionBar({ label, count, max, index }: Props) {
  const target = max > 0 ? count / max : 0;
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withDelay(index * 90, withTiming(target, { duration: 700 }));
  }, [target, index, progress]);

  const fillStyle = useAnimatedStyle(() => ({
    width: `${progress.value * 100}%`,
  }));

  return (
    <View style={styles.row}>
      <Text style={styles.label}>{capitalize(label)}</Text>
      <View style={styles.track}>
        <Animated.View style={[styles.fill, fillStyle]} />
      </View>
      <Text style={styles.count}>{count}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.md },
  label: { width: 84, fontFamily: fonts.sans, fontSize: 14, color: colors.textMuted },
  track: {
    flex: 1,
    height: 12,
    backgroundColor: colors.track,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  fill: { height: '100%', backgroundColor: colors.black, borderRadius: radius.pill },
  count: { width: 28, textAlign: 'right', fontFamily: fonts.sansMedium, fontSize: 14, color: colors.text },
});
