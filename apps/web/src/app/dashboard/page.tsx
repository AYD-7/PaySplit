"use client";

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { apiRequest } from '@/lib/api/client';
import { formatMinorUnits } from '@/lib/format-money';

type User={id:string;email:string;role:string};
type Wallet={id:string;name:string;category:string;balanceMinor:string;currency:string};
type Rule={id:string;name:string;method:string;priority:number;isActive:boolean};
type Collection={id:string;status:string;accountName:string|null;accountNumber:string|null;accountNumberMasked:string|null;bankName:string|null;currency:string;provider:string|null};
type Kyc={status:string};
type Transaction={id:string;type:'SALARY_RECEIPT'|'WALLET_ALLOCATION'|'BENEFICIARY_TRANSFER';status:string;reference:string;amountMinor:string;currency:string;createdAt:string;details:{executionId?:string|null;executionStatus?:string|null;beneficiaryName?:string;destinationName?:string;requiresReconciliation?:boolean}};
type TransactionPage={items:Transaction[];page:number;limit:number;total:number;hasMore:boolean};

export default function DashboardPage(){
  const router=useRouter();const cache=useQueryClient();
  const [identity,setIdentity]=useState({firstName:'',lastName:'',phone:''});
  const me=useQuery({queryKey:['me'],queryFn:()=>apiRequest<User>('/auth/me')});
  const wallets=useQuery({queryKey:['wallets'],queryFn:()=>apiRequest<Wallet[]>('/wallets')});
  const rules=useQuery({queryKey:['split-rules'],queryFn:()=>apiRequest<Rule[]>('/split-rules')});
  const collection=useQuery({queryKey:['collection-account'],queryFn:()=>apiRequest<Collection|null>('/collection-account')});
  const kyc=useQuery({queryKey:['kyc-status'],queryFn:()=>apiRequest<Kyc>('/kyc/status')});
  const transactions=useQuery({queryKey:['transactions',1],queryFn:()=>apiRequest<TransactionPage>('/transactions?limit=10&page=1')});
  const provision=useMutation({mutationFn:()=>apiRequest<Collection>('/collection-account',{method:'POST',body:JSON.stringify(identity)}),onSuccess:()=>cache.invalidateQueries({queryKey:['collection-account']})});
  const run=useMutation({mutationFn:(receiptId:string)=>apiRequest(`/transactions/${receiptId}/run-now`,{method:'POST'}),onSuccess:async()=>{await Promise.all([cache.invalidateQueries({queryKey:['transactions']}),cache.invalidateQueries({queryKey:['wallets']})]);}});
  const signOut=async()=>{await getSupabaseBrowserClient().auth.signOut();router.replace('/sign-in');};
  return <main className="dashboard-shell"><header className="topbar"><Link className="brand" href="/dashboard">PaySplit</Link><div className="user-actions"><span>{me.data?.email??'Your account'}</span><button className="quiet-button" onClick={signOut}>Sign out</button></div></header>
    <section className="dashboard-content"><p className="eyebrow">Your account</p><h1>Dashboard</h1>{me.isLoading?<p className="muted" role="status">Loading account…</p>:me.error?<p className="form-error" role="alert">{me.error.message}</p>:<p className="muted">Signed in as {me.data?.email}.</p>}
      <div className="section-heading"><h2>Salary collection account</h2></div>
      {collection.isLoading?<p className="muted" role="status">Loading collection account…</p>:collection.error?<p role="alert" className="form-error">{collection.error.message}</p>:collection.data?.status==='ACTIVE'?<div className="empty-state"><strong>{collection.data.accountName??'Paystack collection account'}</strong><p>{collection.data.bankName} · {collection.data.accountNumberMasked}</p><p>Account number: {collection.data.accountNumber} · {collection.data.currency}</p></div>:<div className="empty-state"><strong>{collection.data?.status==='PENDING'?'Collection account assignment pending':'Create a test collection account'}</strong><p>Paystack Test Mode only. A confirmed bank payment event is required before salary processing.</p>{!collection.data||collection.data.status==='FAILED'?<form onSubmit={event=>{event.preventDefault();provision.mutate();}} noValidate><label htmlFor="firstName">First name</label><input id="firstName" value={identity.firstName} onChange={e=>setIdentity({...identity,firstName:e.target.value})}/><label htmlFor="lastName">Last name</label><input id="lastName" value={identity.lastName} onChange={e=>setIdentity({...identity,lastName:e.target.value})}/><label htmlFor="phone">Phone</label><input id="phone" inputMode="tel" placeholder="+2348012345678" value={identity.phone} onChange={e=>setIdentity({...identity,phone:e.target.value})}/>{provision.error&&<p className="form-error" role="alert">{provision.error.message}</p>}<button className="primary-button" disabled={provision.isPending}>{provision.isPending?'Requesting…':'Request test account'}</button></form>:null}</div>}
      <div className="section-heading"><h2>Identity verification</h2></div>{kyc.isLoading?<p className="muted">Loading verification status…</p>:kyc.error?<p className="form-error" role="alert">{kyc.error.message}</p>:<p className="muted">Status: <strong>{kyc.data?.status??'NOT_STARTED'}</strong>. Financial execution is blocked until approved.</p>}
      <div className="section-heading"><h2>Wallets</h2><Link className="quiet-button" href="/wallets/new">Add Wallet</Link></div>{wallets.isLoading?<p className="muted" role="status">Loading Wallets…</p>:wallets.error?<p className="form-error" role="alert">{wallets.error.message}</p>:wallets.data?.length?<ul className="item-list">{wallets.data.map(wallet=><li key={wallet.id}><strong>{wallet.name}</strong><span>{wallet.category}</span><span>{formatMinorUnits(wallet.balanceMinor,wallet.currency)}</span></li>)}</ul>:<div className="empty-state"><strong>No Wallets yet</strong><p>Create a Wallet to prepare a savings destination. No balance is shown until a ledger allocation exists.</p></div>}
      <div className="section-heading"><h2>Split rules</h2><div className="action-links"><Link className="quiet-button" href="/beneficiaries/new">Add Beneficiary</Link><Link className="quiet-button" href="/split-rules/new">Add split rule</Link></div></div>{rules.isLoading?<p className="muted" role="status">Loading rules…</p>:rules.error?<p className="form-error" role="alert">{rules.error.message}</p>:rules.data?.length?<ul className="item-list">{rules.data.map(rule=><li key={rule.id}><strong>{rule.name}</strong><span>{rule.method}</span><span>Priority {rule.priority} · {rule.isActive?'Active':'Paused'}</span></li>)}</ul>:<div className="empty-state"><strong>No split rules yet</strong><p>Rules can be created after you add a Wallet or Beneficiary.</p></div>}
      <div className="section-heading"><h2>Recent financial activity</h2><Link className="quiet-button" href="/transactions">View history</Link></div>
      {transactions.isLoading?<p className="muted" role="status">Loading transaction history…</p>:transactions.error?<p className="form-error" role="alert">{transactions.error.message}</p>:transactions.data?.items.length?<ul className="item-list">{transactions.data.items.map(item=><li key={`${item.type}-${item.id}`}><strong>{item.type.replaceAll('_',' ')}</strong><span>{item.details.beneficiaryName??item.details.destinationName??item.reference}</span><span>{formatMinorUnits(item.amountMinor,item.currency)} · {item.status}</span>{item.type==='SALARY_RECEIPT'&&item.details.executionStatus==='BLOCKED'&&<span>KYC approval required before Run Now.</span>}{item.type==='SALARY_RECEIPT'&&item.details.executionStatus==='BLOCKED'&&kyc.data?.status==='APPROVED'&&<button className="quiet-button" disabled={run.isPending} onClick={()=>run.mutate(item.id)}>Run Now</button>}{item.type==='BENEFICIARY_TRANSFER'&&item.details.requiresReconciliation&&<Link className="quiet-button" href={`/transactions/${item.id}`}>Review status</Link>}</li>)}</ul>:<div className="empty-state"><strong>No financial activity yet</strong><p>Only confirmed salary receipts and recorded ledger activity appear here.</p></div>}
      {run.error&&<p className="form-error" role="alert">{run.error.message}</p>}
    </section></main>;
}
