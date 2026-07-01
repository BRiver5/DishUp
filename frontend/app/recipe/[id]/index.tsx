import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, {
  FadeIn,
  useAnimatedStyle,
  useDerivedValue,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PrimaryButton } from '../../../src/components/PrimaryButton';
import { ErrorView, LoadingView } from '../../../src/components/StateViews';
import { ingredientEmoji } from '../../../src/components/ingredientEmoji';
import { errorMessage, resolveMediaUrl } from '../../../src/api/client';
import { useRecipe } from '../../../src/hooks/useRecipes';
import { capitalize, colors, fonts, radius, spacing, type } from '../../../src/theme';

export default function RecipeDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const recipeId = Number(id);
  const router = useRouter();
  const { data: recipe, isLoading, isError, error, refetch } = useRecipe(recipeId);
  const [stepsOpen, setStepsOpen] = useState(true);

  const chevron = useDerivedValue(() => withTiming(stepsOpen ? 1 : 0, { duration: 200 }));
  const chevronStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${chevron.value * 180}deg` }],
  }));

  if (isLoading) return <LoadingView />;
  if (isError || !recipe)
    return <ErrorView message={errorMessage(error)} onRetry={refetch} />;

  return (
    <View style={styles.root}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <View style={styles.banner}>
          {recipe.photo_url ? (
            <Image source={{ uri: resolveMediaUrl(recipe.photo_url) }} style={styles.bannerImg} contentFit="cover" />
          ) : (
            <View style={[styles.bannerImg, styles.bannerFallback]}>
              <Ionicons name="restaurant-outline" size={48} color={colors.textMuted} />
            </View>
          )}
          <SafeAreaView edges={['top']} style={styles.bannerOverlay}>
            <Pressable style={styles.backBtn} onPress={() => router.back()} hitSlop={10}>
              <Ionicons name="chevron-back" size={22} color={colors.text} />
            </Pressable>
          </SafeAreaView>
        </View>

        <View style={styles.body}>
          <Text style={styles.title}>{recipe.title}</Text>
          <View style={styles.metaRow}>
            <Meta icon="pricetag-outline" text={capitalize(recipe.category)} />
            <Meta icon="time-outline" text={`${recipe.cook_time_minutes} min`} />
            <Meta icon="people-outline" text={`${recipe.servings} servings`} />
            <Meta icon="speedometer-outline" text={capitalize(recipe.difficulty)} />
          </View>

          <View style={styles.ingredients}>
            {recipe.ingredients.map((ing, i) => (
              <View
                key={ing.id}
                style={[styles.ingredientRow, i > 0 && styles.divider]}
              >
                <Text style={styles.ingEmoji}>{ingredientEmoji(ing.name)}</Text>
                <Text style={styles.ingName}>{ing.name}</Text>
                <Text style={styles.ingAmount}>{ing.amount}</Text>
              </View>
            ))}
          </View>

          <Pressable style={styles.stepsHeader} onPress={() => setStepsOpen((v) => !v)}>
            <Text style={styles.sectionTitle}>Steps ({recipe.steps.length})</Text>
            <Animated.View style={chevronStyle}>
              <Ionicons name="chevron-up" size={22} color={colors.text} />
            </Animated.View>
          </Pressable>

          {stepsOpen &&
            recipe.steps.map((step) => (
              <Animated.View key={step.id} entering={FadeIn.duration(200)} style={styles.stepCard}>
                <View style={styles.stepBadge}>
                  <Text style={styles.stepBadgeText}>{step.position}</Text>
                </View>
                <Text style={styles.stepText}>{step.instruction}</Text>
              </Animated.View>
            ))}
        </View>
      </ScrollView>

      <SafeAreaView edges={['bottom']} style={styles.footer}>
        <PrimaryButton
          label="Start Cooking"
          onPress={() => router.push(`/recipe/${recipe.id}/cook`)}
        />
      </SafeAreaView>
    </View>
  );
}

function Meta({ icon, text }: { icon: keyof typeof Ionicons.glyphMap; text: string }) {
  return (
    <View style={styles.meta}>
      <Ionicons name={icon} size={15} color={colors.textMuted} />
      <Text style={styles.metaText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  scroll: { paddingBottom: 40 },
  banner: { height: 300, backgroundColor: colors.card },
  bannerImg: { ...StyleSheet.absoluteFillObject },
  bannerFallback: { alignItems: 'center', justifyContent: 'center' },
  bannerOverlay: { position: 'absolute', top: 0, left: 0, right: 0, padding: spacing.lg },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { padding: spacing.lg },
  title: { ...type.screenTitle, fontSize: 30, marginBottom: spacing.md },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.lg, marginBottom: spacing.xl },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  metaText: { fontFamily: fonts.sans, fontSize: 14, color: colors.textMuted },
  ingredients: { marginBottom: spacing.xl },
  ingredientRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  divider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  ingEmoji: { fontSize: 20, width: 32 },
  ingName: { flex: 1, fontFamily: fonts.sans, fontSize: 16, color: colors.text },
  ingAmount: { fontFamily: fonts.sans, fontSize: 15, color: colors.textMuted },
  stepsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  sectionTitle: { ...type.sectionTitle },
  stepCard: {
    flexDirection: 'row',
    gap: spacing.md,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  stepBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.black,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBadgeText: { fontFamily: fonts.sansBold, fontSize: 14, color: colors.white },
  stepText: { flex: 1, fontFamily: fonts.sans, fontSize: 15, lineHeight: 22, color: colors.text, paddingTop: 3 },
  footer: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    backgroundColor: colors.background,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
});
