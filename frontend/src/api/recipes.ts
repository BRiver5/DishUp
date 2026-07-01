import { api } from './client';
import type {
  Category,
  RecipeCreate,
  RecipeDetail,
  RecipeListItem,
} from './types';

export async function fetchRecipes(params: {
  category?: Category | 'all';
  search?: string;
}): Promise<RecipeListItem[]> {
  const query: Record<string, string> = {};
  if (params.category && params.category !== 'all') query.category = params.category;
  if (params.search) query.search = params.search;
  const { data } = await api.get<RecipeListItem[]>('/recipes', { params: query });
  return data;
}

export async function fetchRecipe(id: number): Promise<RecipeDetail> {
  const { data } = await api.get<RecipeDetail>(`/recipes/${id}`);
  return data;
}

export async function createRecipe(body: RecipeCreate): Promise<RecipeDetail> {
  const { data } = await api.post<RecipeDetail>('/recipes', body);
  return data;
}

export async function updateRecipe(
  id: number,
  body: RecipeCreate,
): Promise<RecipeDetail> {
  const { data } = await api.put<RecipeDetail>(`/recipes/${id}`, body);
  return data;
}

export async function deleteRecipe(id: number): Promise<void> {
  await api.delete(`/recipes/${id}`);
}

/**
 * Upload a photo for a recipe. `uri` is a local file:// URI from the image
 * picker; it is sent as real multipart/form-data to the backend.
 */
export async function uploadRecipePhoto(
  id: number,
  uri: string,
): Promise<string> {
  const name = uri.split('/').pop() ?? `photo-${Date.now()}.jpg`;
  const ext = name.split('.').pop()?.toLowerCase();
  const mime =
    ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg';

  const form = new FormData();
  // React Native's FormData accepts this file shape.
  form.append('file', { uri, name, type: mime } as unknown as Blob);

  const { data } = await api.post<{ photo_url: string }>(
    `/recipes/${id}/photo`,
    form,
    { headers: { 'Content-Type': 'multipart/form-data' } },
  );
  return data.photo_url;
}

export async function startCook(id: number): Promise<number> {
  const { data } = await api.post<{ log_id: number }>(`/recipes/${id}/cook`);
  return data.log_id;
}

export async function rateCookLog(logId: number, rating: number): Promise<void> {
  await api.post(`/cook-logs/${logId}/rate`, { rating });
}
