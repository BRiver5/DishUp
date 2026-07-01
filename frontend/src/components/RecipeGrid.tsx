import { ReactElement } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';

import { colors, spacing } from '../theme';
import type { RecipeListItem } from '../api/types';
import { RecipeCard } from './RecipeCard';

interface Props {
  recipes: RecipeListItem[];
  onPressItem: (id: number) => void;
  refreshing?: boolean;
  onRefresh?: () => void;
  ListHeaderComponent?: ReactElement;
  ListEmptyComponent?: ReactElement;
}

/** Shared 2-column recipe grid used by Home and Search. */
export function RecipeGrid({
  recipes,
  onPressItem,
  refreshing,
  onRefresh,
  ListHeaderComponent,
  ListEmptyComponent,
}: Props) {
  return (
    <FlatList
      data={recipes}
      keyExtractor={(item) => String(item.id)}
      numColumns={2}
      columnWrapperStyle={styles.column}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      ListHeaderComponent={ListHeaderComponent}
      ListEmptyComponent={ListEmptyComponent}
      renderItem={({ item, index }) => (
        <RecipeCard recipe={item} index={index} onPress={() => onPressItem(item.id)} />
      )}
      ItemSeparatorComponent={() => <View style={{ height: spacing.md }} />}
      refreshControl={
        onRefresh ? (
          <RefreshControl
            refreshing={!!refreshing}
            onRefresh={onRefresh}
            tintColor={colors.black}
          />
        ) : undefined
      }
    />
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: spacing.lg, paddingBottom: 120 },
  column: { gap: spacing.md },
});
