import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  SlideInLeft,
  SlideInRight,
  SlideOutLeft,
  SlideOutRight,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PrimaryButton } from '../../../src/components/PrimaryButton';
import { RatingPrompt } from '../../../src/components/RatingPrompt';
import { ErrorView, LoadingView } from '../../../src/components/StateViews';
import { errorMessage } from '../../../src/api/client';
import { useFinishCooking, useRecipe } from '../../../src/hooks/useRecipes';
import { colors, fonts, radius, spacing } from '../../../src/theme';

export default function CookScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const recipeId = Number(id);
  const router = useRouter();
  const { data: recipe, isLoading, isError, error, refetch } = useRecipe(recipeId);

  const [index, setIndex] = useState(0);
  const [forward, setForward] = useState(true);
  const [rating, setRating] = useState(false);
  const finish = useFinishCooking();

  const total = recipe?.steps.length ?? 0;
  const progress = useSharedValue(0);
  useEffect(() => {
    if (total > 0) progress.value = withTiming((index + 1) / total, { duration: 300 });
  }, [index, total, progress]);
  const progressStyle = useAnimatedStyle(() => ({ width: `${progress.value * 100}%` }));

  if (isLoading) return <LoadingView />;
  if (isError || !recipe)
    return <ErrorView message={errorMessage(error)} onRetry={refetch} />;

  const isLast = index === total - 1;
  const step = recipe.steps[index];

  const next = () => {
    if (isLast) {
      setRating(true);
    } else {
      setForward(true);
      setIndex((i) => i + 1);
    }
  };
  const back = () => {
    if (index === 0) {
      router.back();
    } else {
      setForward(false);
      setIndex((i) => i - 1);
    }
  };

  const doFinish = (value: number | null) => {
    finish.mutate(
      { recipeId, rating: value },
      {
        onSuccess: () => router.back(),
        onError: (e) => Alert.alert('Could not finish', errorMessage(e)),
      },
    );
  };

  return (
    <View style={styles.root}>
      <SafeAreaView edges={['top', 'bottom']} style={styles.safe}>
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} hitSlop={10}>
            <Ionicons name="close" size={26} color={colors.text} />
          </Pressable>
          <Text style={styles.counter}>
            Step {index + 1} of {total}
          </Text>
          <View style={{ width: 26 }} />
        </View>

        <View style={styles.track}>
          <Animated.View style={[styles.fill, progressStyle]} />
        </View>

        <View style={styles.stepArea}>
          <Animated.View
            key={step.id}
            entering={forward ? SlideInRight.duration(280) : SlideInLeft.duration(280)}
            exiting={forward ? SlideOutLeft.duration(200) : SlideOutRight.duration(200)}
            style={styles.stepInner}
          >
            <Text style={styles.stepNumber}>{step.position}</Text>
            <Text style={styles.stepText}>{step.instruction}</Text>
          </Animated.View>
        </View>

        <View style={styles.controls}>
          <PrimaryButton
            label="Back"
            variant="outline"
            onPress={back}
            style={styles.backBtn}
          />
          <PrimaryButton
            label={isLast ? 'Finish Cooking' : 'Next'}
            onPress={next}
            style={styles.nextBtn}
          />
        </View>
      </SafeAreaView>

      {rating && (
        <RatingPrompt
          submitting={finish.isPending}
          onSubmit={(value) => doFinish(value)}
          onSkip={() => doFinish(null)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  safe: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  counter: { fontFamily: fonts.sansMedium, fontSize: 15, color: colors.textMuted },
  track: {
    height: 6,
    backgroundColor: colors.track,
    borderRadius: radius.pill,
    marginHorizontal: spacing.lg,
    overflow: 'hidden',
  },
  fill: { height: '100%', backgroundColor: colors.black, borderRadius: radius.pill },
  stepArea: { flex: 1, justifyContent: 'center', paddingHorizontal: spacing.xl, overflow: 'hidden' },
  stepInner: { alignItems: 'flex-start' },
  stepNumber: { fontFamily: fonts.serif, fontSize: 64, color: colors.card },
  stepText: { fontFamily: fonts.serifRegular, fontSize: 30, lineHeight: 42, color: colors.text, marginTop: spacing.md },
  controls: { flexDirection: 'row', gap: spacing.md, paddingHorizontal: spacing.lg, paddingTop: spacing.md },
  backBtn: { flex: 1 },
  nextBtn: { flex: 2 },
});
