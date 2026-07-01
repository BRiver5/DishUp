import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { DistributionBar } from '../../src/components/DistributionBar';
import { EmptyState } from '../../src/components/EmptyState';
import { FloatingAddButton } from '../../src/components/FloatingAddButton';
import { StarRating } from '../../src/components/StarRating';
import { StatCard } from '../../src/components/StatCard';
import { ErrorView, LoadingView } from '../../src/components/StateViews';
import { errorMessage, resolveMediaUrl } from '../../src/api/client';
import { useKitchenRatings, useKitchenSummary } from '../../src/hooks/useKitchen';
import { capitalize, colors, fonts, radius, spacing, type } from '../../src/theme';

export default function ProfileScreen() {
  const router = useRouter();
  const summary = useKitchenSummary();
  const ratings = useKitchenRatings();

  const refreshing = summary.isRefetching || ratings.isRefetching;
  const refetchAll = () => {
    summary.refetch();
    ratings.refetch();
  };

  if (summary.isLoading || ratings.isLoading) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <LoadingView />
      </SafeAreaView>
    );
  }

  if (summary.isError) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ErrorView message={errorMessage(summary.error)} onRetry={refetchAll} />
      </SafeAreaView>
    );
  }

  const s = summary.data!;
  const maxCount = s.category_distribution.reduce((m, c) => Math.max(m, c.count), 0);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={refetchAll} tintColor={colors.black} />
        }
      >
        <Text style={styles.heading}>Your Kitchen</Text>

        <View style={styles.statGrid}>
          <View style={styles.statRow}>
            <StatCard label="Total recipes" value={String(s.total_recipes)} />
            <StatCard label="Recipes cooked" value={String(s.recipes_cooked)} />
          </View>
          <View style={styles.statRow}>
            <StatCard
              label="Favorite category"
              value={s.favorite_category ? capitalize(s.favorite_category) : '—'}
            />
            <StatCard
              label="Average rating"
              value={s.average_rating != null ? s.average_rating.toFixed(1) : '—'}
              withStar={s.average_rating != null}
            />
          </View>
        </View>

        {s.category_distribution.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Category distribution</Text>
            {s.category_distribution.map((c, i) => (
              <DistributionBar
                key={c.category}
                label={c.category}
                count={c.count}
                max={maxCount}
                index={i}
              />
            ))}
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>My Ratings</Text>
          {ratings.data && ratings.data.length > 0 ? (
            ratings.data.map((r) => (
              <Pressable
                key={r.recipe_id}
                style={styles.ratingRow}
                onPress={() => router.push(`/recipe/${r.recipe_id}`)}
              >
                {r.photo_url ? (
                  <Image source={{ uri: resolveMediaUrl(r.photo_url) }} style={styles.thumb} contentFit="cover" />
                ) : (
                  <View style={[styles.thumb, styles.thumbFallback]}>
                    <Ionicons name="restaurant-outline" size={20} color={colors.textMuted} />
                  </View>
                )}
                <Text style={styles.ratingTitle} numberOfLines={1}>
                  {r.title}
                </Text>
                <StarRating rating={r.rating} />
              </Pressable>
            ))
          ) : (
            <EmptyState
              icon="star-outline"
              title="No ratings yet"
              subtitle="Cook a recipe and rate it to see it here."
            />
          )}
        </View>
      </ScrollView>

      <FloatingAddButton onPress={() => router.push('/recipe/new')} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: spacing.lg, paddingBottom: 120 },
  heading: { ...type.screenTitle, marginTop: spacing.md, marginBottom: spacing.lg },
  statGrid: { gap: spacing.md },
  statRow: { flexDirection: 'row', gap: spacing.md },
  section: { marginTop: spacing.xl },
  sectionTitle: { ...type.sectionTitle, marginBottom: spacing.lg },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  thumb: { width: 48, height: 48, borderRadius: 24 },
  thumbFallback: { backgroundColor: colors.card, alignItems: 'center', justifyContent: 'center' },
  ratingTitle: { flex: 1, fontFamily: fonts.sansBold, fontSize: 16, color: colors.text },
});
