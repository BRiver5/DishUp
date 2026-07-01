import { api } from './client';
import type { KitchenSummary, RatingRow } from './types';

export async function fetchKitchenSummary(): Promise<KitchenSummary> {
  const { data } = await api.get<KitchenSummary>('/kitchen/summary');
  return data;
}

export async function fetchKitchenRatings(): Promise<RatingRow[]> {
  const { data } = await api.get<RatingRow[]>('/kitchen/ratings');
  return data;
}
