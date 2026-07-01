import { ActivityIndicator, StyleSheet, Text, ViewStyle } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  runOnJS,
} from 'react-native-reanimated';

import { colors, fonts, radius, spacing } from '../theme';

interface Props {
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: 'solid' | 'outline';
  style?: ViewStyle;
}

/** Full-width black pill button with a subtle spring scale-down on press. */
export function PrimaryButton({
  label,
  onPress,
  loading = false,
  disabled = false,
  variant = 'solid',
  style,
}: Props) {
  const scale = useSharedValue(1);
  const isDisabled = disabled || loading;

  const tap = Gesture.Tap()
    .maxDuration(10000)
    .enabled(!isDisabled)
    .onBegin(() => {
      scale.value = withSpring(0.97, { damping: 15, stiffness: 300 });
    })
    .onFinalize((_e, success) => {
      scale.value = withSpring(1, { damping: 15, stiffness: 300 });
      if (success) runOnJS(onPress)();
    });

  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const solid = variant === 'solid';

  return (
    <GestureDetector gesture={tap}>
      <Animated.View
        style={[
          styles.base,
          solid ? styles.solid : styles.outline,
          isDisabled && styles.disabled,
          animStyle,
          style,
        ]}
      >
        {loading ? (
          <ActivityIndicator color={solid ? colors.white : colors.black} />
        ) : (
          <Text style={[styles.label, solid ? styles.labelSolid : styles.labelOutline]}>
            {label}
          </Text>
        )}
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  base: {
    height: 56,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  solid: { backgroundColor: colors.black },
  outline: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.border },
  disabled: { opacity: 0.5 },
  label: { fontFamily: fonts.sansBold, fontSize: 16 },
  labelSolid: { color: colors.white },
  labelOutline: { color: colors.black },
});
