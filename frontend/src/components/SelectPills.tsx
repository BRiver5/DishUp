import { Pressable, StyleSheet, Text, View } from 'react-native';

import { capitalize, colors, fonts, radius, spacing } from '../theme';

interface Props<T extends string> {
  options: readonly T[];
  value: T | null;
  onChange: (value: T) => void;
}

/** Single-select row of pills. Active = solid black. Used for Category. */
export function SelectPills<T extends string>({ options, value, onChange }: Props<T>) {
  return (
    <View style={styles.row}>
      {options.map((opt) => {
        const active = value === opt;
        return (
          <Pressable
            key={opt}
            onPress={() => onChange(opt)}
            style={[styles.pill, active ? styles.active : styles.inactive]}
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
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  pill: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm + 2,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  active: { backgroundColor: colors.black, borderColor: colors.black },
  inactive: { backgroundColor: colors.surface, borderColor: colors.border },
  text: { fontFamily: fonts.sansMedium, fontSize: 14 },
  textActive: { color: colors.white },
  textInactive: { color: colors.text },
});
