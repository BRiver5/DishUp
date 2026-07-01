import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EmptyState } from '../../src/components/EmptyState';
import { FilterPills, FilterValue } from '../../src/components/FilterPills';
import { FloatingAddButton } from '../../src/components/FloatingAddButton';
import { RecipeGrid } from '../../src/components/RecipeGrid';
import { ErrorView, LoadingView } from '../../src/components/StateViews';
import { errorMessage } from '../../src/api/client';
import { useRecipes } from '../../src/hooks/useRecipes';
import { colors, spacing, type } from '../../src/theme';

export default function HomeScreen() {
  const router = useRouter();
  const [filter, setFilter] = useState<FilterValue>('all');
  const { data, isLoading, isError, error, refetch, isRefetching } = useRecipes(filter);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.topBar}>
        <View style={styles.header}>
          <View style={styles.wordmarkRow}>
            <Ionicons name="cafe-outline" size={24} color={colors.text} />
            <Text style={styles.wordmark}>DishUp</Text>
          </View>
          <Pressable onPress={() => router.push('/search')} hitSlop={10}>
            <Ionicons name="search" size={24} color={colors.text} />
          </Pressable>
        </View>

        <FilterPills value={filter} onChange={setFilter} />
      </View>

      {isLoading ? (
        <LoadingView />
      ) : isError ? (
        <ErrorView message={errorMessage(error)} onRetry={refetch} />
      ) : (
        <RecipeGrid
          recipes={data ?? []}
          onPressItem={(id) => router.push(`/recipe/${id}`)}
          refreshing={isRefetching}
          onRefresh={refetch}
          ListEmptyComponent={
            <EmptyState
              title="No recipes yet"
              subtitle="Add your first one and it will show up here."
            />
          }
        />
      )}

      <FloatingAddButton onPress={() => router.push('/recipe/new')} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  topBar: {
    backgroundColor: colors.background,
    zIndex: 10,
    elevation: 4,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xs,
  },
  wordmarkRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  wordmark: { ...type.wordmark },
});
