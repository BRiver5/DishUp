import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import {
  createRecipe,
  deleteRecipe,
  fetchRecipe,
  fetchRecipes,
  rateCookLog,
  startCook,
  updateRecipe,
  uploadRecipePhoto,
} from '../api/recipes';
import type { Category, RecipeCreate } from '../api/types';

export const recipeKeys = {
  all: ['recipes'] as const,
  list: (category?: Category | 'all', search?: string) =>
    ['recipes', { category: category ?? 'all', search: search ?? '' }] as const,
  detail: (id: number) => ['recipe', id] as const,
};

export function useRecipes(category?: Category | 'all', search?: string) {
  return useQuery({
    queryKey: recipeKeys.list(category, search),
    queryFn: () => fetchRecipes({ category, search }),
  });
}

export function useRecipe(id: number) {
  return useQuery({
    queryKey: recipeKeys.detail(id),
    queryFn: () => fetchRecipe(id),
    enabled: Number.isFinite(id) && id > 0,
  });
}

export function useCreateRecipe() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: { body: RecipeCreate; photoUri?: string | null }) => {
      const recipe = await createRecipe(input.body);
      if (input.photoUri) {
        await uploadRecipePhoto(recipe.id, input.photoUri);
      }
      return recipe;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: recipeKeys.all });
      qc.invalidateQueries({ queryKey: ['kitchen'] });
    },
  });
}

export function useUpdateRecipe() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: { id: number; body: RecipeCreate }) =>
      updateRecipe(input.id, input.body),
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: recipeKeys.all });
      qc.invalidateQueries({ queryKey: recipeKeys.detail(vars.id) });
      qc.invalidateQueries({ queryKey: ['kitchen'] });
    },
  });
}

export function useDeleteRecipe() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteRecipe(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: recipeKeys.all });
      qc.invalidateQueries({ queryKey: ['kitchen'] });
    },
  });
}

/** Finishing "Start Cooking": log the cook, then optionally rate it. */
export function useFinishCooking() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: { recipeId: number; rating?: number | null }) => {
      const logId = await startCook(input.recipeId);
      if (input.rating != null) {
        await rateCookLog(logId, input.rating);
      }
      return logId;
    },
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ['kitchen'] });
      qc.invalidateQueries({ queryKey: recipeKeys.all });
      qc.invalidateQueries({ queryKey: recipeKeys.detail(vars.recipeId) });
    },
  });
}
