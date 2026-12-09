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
    onSuccess: () => cache.invalidateQueries({ queryKey: ['transaction', id] }),
  });
  const reconcile = useMutation({
    mutationFn: () => reconcileTransfer(id),
    onSuccess: () => cache.invalidateQueries({ queryKey: ['transaction', id] }),
  });
  return { transaction, run, reconcile };
}
