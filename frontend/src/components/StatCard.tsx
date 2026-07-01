import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { colors, fonts, radius, spacing, type } from '../theme';

interface Props {
  label: string;
  value: string;
  /** When true, render an amber star after the value (Average rating card). */
  withStar?: boolean;
}

export function StatCard({ label, value, withStar }: Props) {
  return (
    <View style={styles.card}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.valueRow}>
        <Text style={styles.value}>{value}</Text>
        {withStar ? (
          <Ionicons name="star" size={20} color={colors.star} style={styles.star} />
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.lg,
    minHeight: 96,
    justifyContent: 'space-between',
  },
  label: { fontFamily: fonts.sans, fontSize: 14, color: colors.textMuted },
  valueRow: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.sm },
  value: { ...type.statValue },
  star: { marginLeft: 6 },
});
