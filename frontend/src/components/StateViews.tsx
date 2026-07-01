import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, spacing } from '../theme';
import { PrimaryButton } from './PrimaryButton';

export function LoadingView() {
  return (
    <View style={styles.center}>
      <ActivityIndicator color={colors.black} size="large" />
    </View>
  );
}

export function ErrorView({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <View style={styles.center}>
      <Text style={styles.errorText}>{message}</Text>
      {onRetry ? (
        <PrimaryButton label="Retry" variant="outline" onPress={onRetry} style={styles.retry} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  errorText: {
    fontFamily: fonts.sans,
    fontSize: 15,
    color: colors.text,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  retry: { minWidth: 160 },
});
