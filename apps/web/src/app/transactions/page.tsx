'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/api/client';
import { formatMinorUnits } from '@/lib/format-money';

type Transaction = {
  id: string;
  type: string;
  status: string;
  reference: string;
  amountMinor: string;
  currency: string;
  createdAt: string;
  details: Record<string, unknown>;
};
type Page = { items: Transaction[]; page: number; limit: number; hasMore: boolean };

export default function TransactionsPage() {
  const [page, setPage] = useState(1);
  const [type, setType] = useState('');
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const params = new URLSearchParams({ page: String(page), limit: '25' });
  if (type) params.set('type', type);
  if (status) params.set('status', status);
  if (query) params.set('search', query);
  const history = useQuery({
    queryKey: ['transactions', page, type, status, query],
    queryFn: () => apiRequest<Page>(`/transactions?${params.toString()}`),
  });
  return (
    <main className="dashboard-shell">
      <header className="topbar">
        <Link className="brand" href="/dashboard">
          PaySplit
        </Link>
        <Link className="quiet-button" href="/dashboard">
          Dashboard
        </Link>
      </header>
      <section className="dashboard-content">
        <p className="eyebrow">Your account</p>
        <h1>Transaction history</h1>
        <form
          className="auth-card"
          onSubmit={(e) => {
            e.preventDefault();
            setPage(1);
            setQuery(search.trim());
          }}
        >
          <label htmlFor="type">Type</label>
          <select
            id="type"
            value={type}
            onChange={(e) => {
              setPage(1);
              setType(e.target.value);
            }}
          >
            <option value="">All activity</option>
            <option value="SALARY_RECEIPT">Salary receipts</option>
            <option value="WALLET_ALLOCATION">Wallet allocations</option>
            <option value="BENEFICIARY_TRANSFER">Beneficiary transfers</option>
          </select>
          <label htmlFor="status">Status</label>
          <input
            id="status"
            value={status}
            onChange={(e) => {
              setPage(1);
              setStatus(e.target.value);
            }}
            placeholder="e.g. SUCCEEDED, FAILED"
          />
          <label htmlFor="search">Search reference or destination</label>
          <input
            id="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            maxLength={100}
          />
          <button className="primary-button">Search</button>
        </form>
        {history.isLoading ? (
          <p className="muted" role="status">
            Loading transactions…
          </p>
        ) : history.error ? (
          <p className="form-error" role="alert">
            {history.error.message}
          </p>
        ) : history.data?.items.length ? (
          <>
            <ul className="item-list">
              {history.data.items.map((item) => (
                <li key={`${item.type}-${item.id}`}>
                  <strong>{item.type.replaceAll('_', ' ')}</strong>
                  <span>{item.reference}</span>
                  <span>
                    {formatMinorUnits(item.amountMinor, item.currency)} · {item.status}
                  </span>
                  <span>{new Date(item.createdAt).toLocaleString()}</span>
                  <Link className="quiet-button" href={`/transactions/${item.id}`}>
                    Details
                  </Link>
                </li>
              ))}
            </ul>
            <div className="action-links">
              {page > 1 && (
                <button className="quiet-button" onClick={() => setPage((p) => p - 1)}>
                  Previous
                </button>
              )}
              <span className="muted">Page {page}</span>
              {history.data.hasMore && (
                <button className="quiet-button" onClick={() => setPage((p) => p + 1)}>
                  Next
                </button>
              )}
            </div>
          </>
        ) : (
          <div className="empty-state">
            <strong>No matching financial records</strong>
            <p>History shows provider-confirmed receipts and persisted ledger activity.</p>
          </div>
        )}
      </section>
    </main>
  );
}
