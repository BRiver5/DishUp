import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, FadeIn } from 'react-native-reanimated';

import { colors, fonts, radius, spacing, type } from '../theme';
import { resolveMediaUrl } from '../api/client';
import type { RecipeListItem } from '../api/types';
import { CategoryBadge } from './CategoryBadge';
import { StarRating } from './StarRating';

interface Props {
  recipe: RecipeListItem;
  index: number;
  onPress: () => void;
}

/** Grid card: photo with category overlay, serif title, cook time, rating.
 *  Staggered fade + slide-in entrance driven by list index. */
export function RecipeCard({ recipe, index, onPress }: Props) {
  return (
    <Animated.View
      entering={FadeIn.delay(Math.min(index, 8) * 45)
        .duration(300)
        .easing(Easing.out(Easing.quad))}
      style={styles.wrapper}
    >
      <Pressable onPress={onPress} style={styles.card}>
        <View style={styles.photoWrap}>
          {recipe.photo_url ? (
            <Image
              source={{ uri: resolveMediaUrl(recipe.photo_url) }}
              style={styles.photo}
              contentFit="cover"
              transition={200}
            />
          ) : (
            <View style={[styles.photo, styles.photoFallback]}>
              <Ionicons name="restaurant-outline" size={28} color={colors.textMuted} />
            </View>
          )}
          <CategoryBadge category={recipe.category} style={styles.badge} />
        </View>

        <Text style={styles.title} numberOfLines={1}>
          {recipe.title}
        </Text>

        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <Ionicons name="time-outline" size={15} color={colors.textMuted} />
            <Text style={styles.metaText}>{recipe.cook_time_minutes} min</Text>
          </View>
          <StarRating rating={recipe.rating} />
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: { flex: 1 },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.sm,
  },
  photoWrap: { borderRadius: radius.md, overflow: 'hidden' },
  photo: { width: '100%', aspectRatio: 1, borderRadius: radius.md },
  photoFallback: {
    backgroundColor: colors.cardAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: { position: 'absolute', top: spacing.sm, left: spacing.sm },
  title: { ...type.cardTitle, marginTop: spacing.sm, marginHorizontal: spacing.xs },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.xs,
    marginHorizontal: spacing.xs,
    marginBottom: spacing.xs,
  },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontFamily: fonts.sans, fontSize: 13, color: colors.textMuted },
});
