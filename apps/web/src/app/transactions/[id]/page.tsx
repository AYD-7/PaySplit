"use client";

import Link from 'next/link';
import { Suspense } from 'react';
import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/api/client';
import { formatMinorUnits } from '@/lib/format-money';

type Transaction={id:string;type:string;status:string;reference:string;amountMinor:string;currency:string;createdAt:string;details:Record<string,unknown>};
export default function TransactionDetailsPage(){return <Suspense fallback={<main className="dashboard-shell"><p className="muted" role="status">Loading transaction…</p></main>}><TransactionDetails /></Suspense>;}
function TransactionDetails(){
  const {id}=useParams<{id:string}>();const transaction=useQuery({queryKey:['transaction',id],queryFn:()=>apiRequest<Transaction>(`/transactions/${encodeURIComponent(id)}`)});
  return <main className="dashboard-shell"><header className="topbar"><Link className="brand" href="/dashboard">PaySplit</Link><Link className="quiet-button" href="/transactions">History</Link></header><section className="dashboard-content"><p className="eyebrow">Financial record</p><h1>Transaction details</h1>{transaction.isLoading?<p className="muted" role="status">Loading transaction…</p>:transaction.error?<p role="alert" className="form-error">{transaction.error.message}</p>:transaction.data?<div className="empty-state"><strong>{transaction.data.type.replaceAll('_',' ')}</strong><p>{formatMinorUnits(transaction.data.amountMinor,transaction.data.currency)} · {transaction.data.status}</p><p>Reference: {transaction.data.reference}</p><p>Recorded: {new Date(transaction.data.createdAt).toLocaleString()}</p><pre>{JSON.stringify(transaction.data.details,null,2)}</pre></div>:null}</section></main>;
}
