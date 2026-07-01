import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, radius, spacing } from '../theme';

interface Props {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
}

/** − / value / + stepper (Servings). */
export function Stepper({ value, onChange, min = 1, max = 99 }: Props) {
  const dec = () => onChange(Math.max(min, value - 1));
  const inc = () => onChange(Math.min(max, value + 1));

  return (
    <View style={styles.container}>
      <Pressable onPress={dec} style={styles.btn} hitSlop={8}>
        <Ionicons name="remove" size={20} color={colors.text} />
      </Pressable>
      <Text style={styles.value}>{value}</Text>
      <Pressable onPress={inc} style={styles.btn} hitSlop={8}>
        <Ionicons name="add" size={20} color={colors.text} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.card,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    height: 52,
  },
  btn: { width: 32, alignItems: 'center', justifyContent: 'center' },
  value: { fontFamily: fonts.sansBold, fontSize: 18, color: colors.text, minWidth: 32, textAlign: 'center' },
});
