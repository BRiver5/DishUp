import { useQuery } from '@tanstack/react-query';

import { fetchKitchenRatings, fetchKitchenSummary } from '../api/kitchen';

export function useKitchenSummary() {
  return useQuery({
    queryKey: ['kitchen', 'summary'],
    queryFn: fetchKitchenSummary,
  });
}

export function useKitchenRatings() {
  return useQuery({
    queryKey: ['kitchen', 'ratings'],
    queryFn: fetchKitchenRatings,
  });
}
