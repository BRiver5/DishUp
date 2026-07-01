import { StyleSheet, Text, View, ViewStyle } from 'react-native';

import { colors, fonts, radius, spacing } from '../theme';
import type { Category } from '../theme';

/** Small uppercase pill overlaid on the top-left of a recipe photo. */
export function CategoryBadge({ category, style }: { category: Category; style?: ViewStyle }) {
  return (
    <View style={[styles.badge, style]}>
      <Text style={styles.text}>{category.toUpperCase()}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.overlay,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
  },
  text: { fontFamily: fonts.sansBold, fontSize: 11, letterSpacing: 0.5, color: colors.text },
});
