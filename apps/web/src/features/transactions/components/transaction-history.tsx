'use client';

import Link from 'next/link';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { FieldGroup } from '@/components/ui/field-group';
import { formatMinorUnits } from '@/lib/format-money';
import { useTransactions } from '../hooks/use-transactions';

/** Owns the history filters and pagination while the route simply mounts this screen. */
export function TransactionHistory() {
  const [page, setPage] = useState(1);
  const [type, setType] = useState('');
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const history = useTransactions(page, type, status, query);
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-[1280px] flex-col px-5 sm:px-8">
      <header className="flex min-h-[82px] items-center justify-between border-b border-border">
        <Link
          className="inline-block text-xl font-bold tracking-[-.04em] text-accent no-underline"
          href="/dashboard"
        >
          PaySplit
        </Link>
        <Link
          className="inline-flex min-h-[38px] items-center rounded-[7px] border border-border bg-transparent px-3 text-foreground no-underline"
          href="/dashboard"
        >
          Dashboard
        </Link>
      </header>
      <section className="py-[54px] [&_h1]:text-[2.8rem] [&_h2]:text-[1.3rem]">
        <p className="text-[.8rem] font-bold uppercase tracking-[.12em] text-accent">
          Your account
        </p>
        <h1 className="my-[18px] max-w-[680px] text-[clamp(2.5rem,7vw,4.5rem)] leading-[1.04] tracking-[-.05em]">
          Transaction history
        </h1>
        <form
          className="grid gap-[9px] rounded-xl border border-border bg-surface p-6 shadow-[0_12px_40px_#17211d0a] sm:p-8 [&_label]:mt-2 [&_label]:text-[.93rem] [&_label]:font-semibold"
          onSubmit={(event) => {
            event.preventDefault();
            setPage(1);
            setQuery(search.trim());
          }}
        >
          <FieldGroup>
            <Label htmlFor="type">Type</Label>
            <select
              className="min-h-11 w-full rounded-[7px] border border-input bg-surface px-3 py-[10px] text-foreground focus:border-accent focus:outline-[3px] focus:outline-ring"
              id="type"
              value={type}
              onChange={(event) => {
                setPage(1);
                setType(event.target.value);
              }}
            >
              <option value="">All activity</option>
              <option value="SALARY_RECEIPT">Salary receipts</option>
              <option value="WALLET_ALLOCATION">Wallet allocations</option>
              <option value="BENEFICIARY_TRANSFER">Beneficiary transfers</option>
            </select>
          </FieldGroup>
          <FieldGroup>
            <Label htmlFor="status">Status</Label>
            <Input
              id="status"
              value={status}
              onChange={(event) => {
                setPage(1);
                setStatus(event.target.value);
              }}
              placeholder="e.g. SUCCEEDED, FAILED"
            />
          </FieldGroup>
          <FieldGroup>
            <Label htmlFor="search">Search reference or destination</Label>
            <Input
              id="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              maxLength={100}
            />
          </FieldGroup>
          <Button>Search</Button>
        </form>
        {history.isLoading ? (
          <p className="text-muted" role="status">
            Loading transactions…
          </p>
        ) : history.error ? (
          <p className="text-[.9rem] text-danger" role="alert">
            {history.error.message}
          </p>
        ) : history.data?.items.length ? (
          <>
            <ul className="grid list-none gap-[10px] p-0 [&>li]:flex [&>li]:items-center [&>li]:justify-between [&>li]:gap-4 [&>li]:rounded-[9px] [&>li]:border [&>li]:border-border [&>li]:bg-surface [&>li]:px-[18px] [&>li]:py-4 [&>li_span]:text-[.9rem] [&>li_span]:text-muted max-[600px]:[&>li]:items-start max-[600px]:[&>li]:flex-col max-[600px]:[&>li]:gap-1">
              {history.data.items.map((item) => (
                <li
                  className="flex items-center justify-between gap-4 rounded-[9px] border border-border bg-surface px-[18px] py-4 max-[600px]:items-start max-[600px]:flex-col max-[600px]:gap-1"
                  key={`${item.type}-${item.id}`}
                >
                  <strong>{item.type.replaceAll('_', ' ')}</strong>
                  <span>{item.reference}</span>
                  <span>
                    {formatMinorUnits(item.amountMinor, item.currency)} · {item.status}
                  </span>
                  <span>{new Date(item.createdAt).toLocaleString()}</span>
                  <Link
                    className="inline-flex min-h-[38px] items-center rounded-[7px] border border-border bg-transparent px-3 text-foreground no-underline"
                    href={`/transactions/${item.id}`}
                  >
                    Details
                  </Link>
                </li>
              ))}
            </ul>
            <div className="flex gap-2">
              {page > 1 && (
                <Button variant="secondary" onClick={() => setPage((current) => current - 1)}>
                  Previous
                </Button>
              )}
              <span className="text-muted">Page {page}</span>
              {history.data.hasMore && (
                <Button variant="secondary" onClick={() => setPage((current) => current + 1)}>
                  Next
                </Button>
              )}
            </div>
          </>
        ) : (
          <div className="my-7 rounded-[10px] border border-border bg-surface px-5 py-[18px] leading-[1.6] text-muted [&>strong]:block [&>strong]:text-foreground [&>p:last-child]:mb-0">
            <strong>No matching financial records</strong>
            <p>History shows provider-confirmed receipts and persisted ledger activity.</p>
          </div>
        )}
      </section>
    </main>
  );
}
