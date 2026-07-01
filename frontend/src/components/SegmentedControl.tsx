import { Pressable, StyleSheet, Text, View } from 'react-native';

import { capitalize, colors, fonts, radius, spacing } from '../theme';

interface Props<T extends string> {
  options: readonly T[];
  value: T | null;
  onChange: (value: T) => void;
}

/** 3-segment control (Difficulty). Active segment = solid black. */
export function SegmentedControl<T extends string>({ options, value, onChange }: Props<T>) {
  return (
    <View style={styles.track}>
      {options.map((opt) => {
        const active = value === opt;
        return (
          <Pressable
            key={opt}
            onPress={() => onChange(opt)}
            style={[styles.segment, active && styles.activeSegment]}
          >
            <Text style={[styles.text, active ? styles.textActive : styles.textInactive]}>
              {capitalize(opt)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderRadius: radius.pill,
    padding: 5,
  },
  segment: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
    borderRadius: radius.pill,
  },
  activeSegment: { backgroundColor: colors.black },
  text: { fontFamily: fonts.sansMedium, fontSize: 14 },
  textActive: { color: colors.white },
  textInactive: { color: colors.text },
});
