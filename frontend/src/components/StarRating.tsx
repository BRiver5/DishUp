import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { colors, fonts } from '../theme';

interface Props {
  rating: number | null;
  size?: number;
  fontSize?: number;
}

/** Single amber star + one-decimal number, matching the reference screenshots.
 *  Shows an em-dash when there is no rating yet. */
export function StarRating({ rating, size = 15, fontSize = 14 }: Props) {
  if (rating == null) {
    return <Text style={[styles.value, { fontSize }]}>—</Text>;
  }
  return (
    <View style={styles.row}>
      <Ionicons name="star" size={size} color={colors.star} />
      <Text style={[styles.value, { fontSize }]}>{rating.toFixed(1)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  value: { fontFamily: fonts.sansMedium, color: colors.text },
});
