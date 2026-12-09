'use client';

import Link from 'next/link';
import { Suspense } from 'react';
import { useParams } from 'next/navigation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/api/client';
import { formatMinorUnits } from '@/lib/format-money';

type Allocation = {
  id: string;
  destinationType: string;
  destinationName: string;
  status: string;
  requestedMinor: string;
  allocatedMinor: string;
  reason: string | null;
  transferStatus: string | null;
  transferReference: string | null;
};
type Details = {
  executionStatus?: string;
  requiresReconciliation?: boolean;
  beneficiaryName?: string;
  destinationName?: string;
  salaryReference?: string;
  allocations?: Allocation[];
};
type Transaction = {
  id: string;
  type: string;
  status: string;
  reference: string;
  amountMinor: string;
  currency: string;
  createdAt: string;
  details: Details;
};
export default function TransactionDetailsPage() {
  return (
    <Suspense
      fallback={
        <main className="dashboard-shell">
          <p className="muted" role="status">
            Loading transaction…
          </p>
        </main>
      }
    >
      <TransactionDetails />
    </Suspense>
  );
}
function TransactionDetails() {
  const { id } = useParams<{ id: string }>();
  const client = useQueryClient();
  const transaction = useQuery({
    queryKey: ['transaction', id],
    queryFn: () => apiRequest<Transaction>(`/transactions/${encodeURIComponent(id)}`),
  });
  const run = useMutation({
    mutationFn: () =>
      apiRequest(`/transactions/${encodeURIComponent(transaction.data!.id)}/run-now`, {
        method: 'POST',
      }),
    onSuccess: () => client.invalidateQueries({ queryKey: ['transaction', id] }),
  });
  const reconcile = useMutation({
    mutationFn: () =>
      apiRequest(`/transactions/${encodeURIComponent(transaction.data!.id)}/reconcile`, {
        method: 'POST',
      }),
    onSuccess: () => client.invalidateQueries({ queryKey: ['transaction', id] }),
  });
  const data = transaction.data;
  const allocations = data?.details.allocations ?? [];
  const canRun = data?.type === 'SALARY_RECEIPT' && data.details.executionStatus === 'BLOCKED';
  const canReconcile =
    data?.type === 'BENEFICIARY_TRANSFER' && Boolean(data.details.requiresReconciliation);
  return (
    <main className="dashboard-shell">
      <header className="topbar">
        <Link className="brand" href="/dashboard">
          PaySplit
        </Link>
        <Link className="quiet-button" href="/transactions">
          History
        </Link>
      </header>
      <section className="dashboard-content">
        <p className="eyebrow">Financial record</p>
        <h1>Transaction details</h1>
        {transaction.isLoading ? (
          <p className="muted" role="status">
            Loading transaction…
          </p>
        ) : transaction.error ? (
          <p role="alert" className="form-error">
            {transaction.error.message}
          </p>
        ) : data ? (
          <div className="empty-state">
            <strong>{data.type.replaceAll('_', ' ')}</strong>
            <p>
              {formatMinorUnits(data.amountMinor, data.currency)} ·{' '}
              {data.status.replaceAll('_', ' ')}
            </p>
            <p>Reference: {data.reference}</p>
            <p>Recorded: {new Date(data.createdAt).toLocaleString()}</p>
            {typeof data.details.beneficiaryName === 'string' && (
              <p>Beneficiary: {data.details.beneficiaryName}</p>
            )}
            {typeof data.details.destinationName === 'string' && (
              <p>Destination: {data.details.destinationName}</p>
            )}
            {typeof data.details.salaryReference === 'string' && (
              <p>Salary reference: {data.details.salaryReference}</p>
            )}
            {data.details.requiresReconciliation === true && (
              <p role="status">
                The provider outcome is not yet confirmed. Reconciliation checks the existing
                transfer; it does not start a new one.
              </p>
            )}
            {allocations.length > 0 && (
              <>
                <h2>Allocation breakdown</h2>
                <ul className="item-list">
                  {allocations.map((item) => (
                    <li key={item.id}>
                      <strong>{item.destinationName}</strong>
                      <span>
                        {formatMinorUnits(item.allocatedMinor, data.currency)} ·{' '}
                        {item.status.replaceAll('_', ' ')}
                      </span>
                      {item.reason && <span>{item.reason.replaceAll('_', ' ')}</span>}
                      {item.transferStatus && (
                        <span>Transfer: {item.transferStatus.replaceAll('_', ' ')}</span>
                      )}
                    </li>
                  ))}
                </ul>
              </>
            )}
            {canRun && (
              <button
                className="primary-button"
                disabled={run.isPending}
                onClick={() => run.mutate()}
              >
                {run.isPending ? 'Processing…' : 'Run allocation now'}
              </button>
            )}
            {canReconcile && (
              <button
                className="primary-button"
                disabled={reconcile.isPending}
                onClick={() => reconcile.mutate()}
              >
                {reconcile.isPending ? 'Checking…' : 'Check transfer status'}
              </button>
            )}
            {(run.error || reconcile.error) && (
              <p role="alert" className="form-error">
                {(run.error || reconcile.error)?.message}
              </p>
            )}
          </div>
        ) : (
          <p className="muted">Transaction not found.</p>
        )}
      </section>
    </main>
  );
}
