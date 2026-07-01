import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, FadeIn, SlideInDown } from 'react-native-reanimated';

import { PrimaryButton } from './PrimaryButton';
import { colors, fonts, radius, spacing } from '../theme';

interface Props {
  onSubmit: (rating: number) => void;
  onSkip: () => void;
  submitting?: boolean;
}

/** Lightweight post-cooking rating prompt: tap 1–5, submit or skip. */
export function RatingPrompt({ onSubmit, onSkip, submitting }: Props) {
  const [rating, setRating] = useState(0);

  return (
    <Animated.View entering={FadeIn.duration(200)} style={styles.backdrop}>
      <Animated.View
        entering={SlideInDown.duration(280).easing(Easing.out(Easing.cubic))}
        style={styles.sheet}
      >
        <Text style={styles.title}>How did it turn out?</Text>
        <Text style={styles.subtitle}>Rate your dish (optional)</Text>

        <View style={styles.stars}>
          {[1, 2, 3, 4, 5].map((n) => (
            <Pressable key={n} onPress={() => setRating(n)} hitSlop={6}>
              <Ionicons
                name={n <= rating ? 'star' : 'star-outline'}
                size={38}
                color={n <= rating ? colors.star : colors.textMuted}
              />
            </Pressable>
          ))}
        </View>

        <PrimaryButton
          label="Submit rating"
          onPress={() => onSubmit(rating)}
          disabled={rating === 0}
          loading={submitting}
          style={styles.submit}
        />
        <Pressable onPress={onSkip} disabled={submitting} hitSlop={8}>
          <Text style={styles.skip}>Skip</Text>
        </Pressable>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    padding: spacing.xl,
    paddingBottom: spacing.xxl,
    alignItems: 'center',
  },
  title: { fontFamily: fonts.serif, fontSize: 24, color: colors.text },
  subtitle: { fontFamily: fonts.sans, fontSize: 14, color: colors.textMuted, marginTop: spacing.xs },
  stars: { flexDirection: 'row', gap: spacing.md, marginVertical: spacing.xl },
  submit: { alignSelf: 'stretch' },
  skip: { fontFamily: fonts.sansMedium, fontSize: 15, color: colors.textMuted, marginTop: spacing.lg },
});
