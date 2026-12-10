'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  getTransaction,
  reconcileTransfer,
  runSalaryAllocation,
} from '../services/transactions.service';

export function useTransactionDetails(id: string) {
  const cache = useQueryClient();
  const transaction = useQuery({
    queryKey: ['transaction', id],
    queryFn: () => getTransaction(id),
  });
  const run = useMutation({
    mutationFn: () => runSalaryAllocation(id),
    onSuccess: async () => {
      await Promise.all([
        cache.invalidateQueries({ queryKey: ['transaction', id] }),
        cache.invalidateQueries({ queryKey: ['transactions'] }),
      ]);
    },
  });
  const reconcile = useMutation({
    mutationFn: () => reconcileTransfer(id),
    onSuccess: async () => {
      await Promise.all([
        cache.invalidateQueries({ queryKey: ['transaction', id] }),
        cache.invalidateQueries({ queryKey: ['transactions'] }),
      ]);
    },
  });
  return { transaction, run, reconcile };
}
