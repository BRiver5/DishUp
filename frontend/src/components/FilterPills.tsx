import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useDerivedValue,
  withTiming,
  interpolateColor,
} from 'react-native-reanimated';

import { CATEGORIES, capitalize, colors, fonts, radius, spacing } from '../theme';
import type { Category } from '../theme';

export type FilterValue = 'all' | Category;

const OPTIONS: FilterValue[] = ['all', ...CATEGORIES];

interface Props {
  value: FilterValue;
  onChange: (value: FilterValue) => void;
}

export function FilterPills({ value, onChange }: Props) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
    >
      {OPTIONS.map((opt) => (
        <Pill
          key={opt}
          label={opt === 'all' ? 'All' : capitalize(opt)}
          active={value === opt}
          onPress={() => onChange(opt)}
        />
      ))}
    </ScrollView>
  );
}

function Pill({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  const progress = useDerivedValue(() =>
    withTiming(active ? 1 : 0, { duration: 220 }),
  );

  const containerStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      progress.value,
      [0, 1],
      [colors.surface, colors.black],
    ),
    borderColor: interpolateColor(
      progress.value,
      [0, 1],
      [colors.border, colors.black],
    ),
  }));

  const textStyle = useAnimatedStyle(() => ({
    color: interpolateColor(progress.value, [0, 1], [colors.text, colors.white]),
  }));

  return (
    <Pressable onPress={onPress}>
      <Animated.View style={[styles.pill, containerStyle]}>
        <Animated.Text style={[styles.pillText, textStyle]}>{label}</Animated.Text>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { gap: spacing.sm, paddingHorizontal: spacing.lg, paddingVertical: spacing.sm },
  pill: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm + 2,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  pillText: { fontFamily: fonts.sansMedium, fontSize: 14 },
});
