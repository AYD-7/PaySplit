'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getKycStatus, refreshKycSubmission, startKycSubmission } from '../services/kyc.service';

// Provider callbacks are only prompts to refresh. Approval always comes from the API status.
export function useKycWorkflow() {
  const cache = useQueryClient();
  const status = useQuery({
    queryKey: ['kyc-status'],
    queryFn: getKycStatus,
    refetchInterval: (query) =>
      ['IN_PROGRESS', 'PENDING', 'REVIEW', 'REQUIRES_REVIEW'].includes(
        query.state.data?.status ?? '',
      )
        ? 5000
        : false,
  });
  const start = useMutation({
    mutationFn: startKycSubmission,
    onSuccess: () => cache.invalidateQueries({ queryKey: ['kyc-status'] }),
  });
  const refresh = useMutation({
    mutationFn: refreshKycSubmission,
    onSuccess: () => cache.invalidateQueries({ queryKey: ['kyc-status'] }),
    onError: () => cache.invalidateQueries({ queryKey: ['kyc-status'] }),
  });
  return { status, start, refresh };
}
