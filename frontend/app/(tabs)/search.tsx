import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EmptyState } from '../../src/components/EmptyState';
import { FloatingAddButton } from '../../src/components/FloatingAddButton';
import { RecipeGrid } from '../../src/components/RecipeGrid';
import { ErrorView, LoadingView } from '../../src/components/StateViews';
import { errorMessage } from '../../src/api/client';
import { useDebounced } from '../../src/hooks/useDebounced';
import { useRecipes } from '../../src/hooks/useRecipes';
import { colors, fonts, radius, spacing } from '../../src/theme';

export default function SearchScreen() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const debounced = useDebounced(query.trim());
  const { data, isLoading, isError, error, refetch } = useRecipes(
    'all',
    debounced || undefined,
  );

  const hasQuery = debounced.length > 0;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.topBar}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={20} color={colors.textMuted} />
          <TextInput
            style={styles.input}
            placeholder="Search recipes"
            placeholderTextColor={colors.textMuted}
            value={query}
            onChangeText={setQuery}
            autoCorrect={false}
            returnKeyType="search"
          />
          {query.length > 0 && (
            <Pressable onPress={() => setQuery('')} hitSlop={8}>
              <Ionicons name="close-circle" size={18} color={colors.textMuted} />
            </Pressable>
          )}
        </View>
      </View>

      {isLoading ? (
        <LoadingView />
      ) : isError ? (
        <ErrorView message={errorMessage(error)} onRetry={refetch} />
      ) : (
        <RecipeGrid
          recipes={data ?? []}
          onPressItem={(id) => router.push(`/recipe/${id}`)}
          ListEmptyComponent={
            hasQuery ? (
              <EmptyState
                icon="search-outline"
                title="No recipes found"
                subtitle={`Nothing matches “${debounced}”.`}
              />
            ) : (
              <EmptyState
                icon="search-outline"
                title="Search your recipes"
                subtitle="Start typing to find a recipe by name."
              />
            )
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
    paddingBottom: spacing.xs,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.card,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.lg,
    height: 50,
    marginHorizontal: spacing.lg,
    marginTop: spacing.sm,
    marginBottom: spacing.sm,
  },
  input: { flex: 1, fontFamily: fonts.sans, fontSize: 16, color: colors.text },
});
