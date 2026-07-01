import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { colors, fonts, radius, spacing } from '../theme';

/** Black pill FAB, bottom-right above the tab bar. */
export function FloatingAddButton({ onPress }: { onPress: () => void }) {
  const scale = useSharedValue(1);

  const tap = Gesture.Tap()
    .maxDuration(10000)
    .onBegin(() => {
      scale.value = withSpring(0.95, { damping: 15, stiffness: 300 });
    })
    .onFinalize((_e, success) => {
      scale.value = withSpring(1, { damping: 15, stiffness: 300 });
      if (success) runOnJS(onPress)();
    });

  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <GestureDetector gesture={tap}>
      <Animated.View style={[styles.fab, animStyle]}>
        <Ionicons name="add" size={22} color={colors.white} />
        <Text style={styles.label}>Add Recipe</Text>
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    right: spacing.lg,
    bottom: spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.black,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md + 2,
    borderRadius: radius.pill,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  label: { fontFamily: fonts.sansBold, fontSize: 16, color: colors.white },
});
