'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { Button } from '@/components/ui/button';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { useDashboardData } from '../hooks/use-dashboard-data';
import {
  BeneficiarySummary,
  CollectionAccountSection,
  KycSummary,
  RecentActivity,
  SplitRuleSummary,
  WalletSummary,
} from './dashboard-sections';

/** The route-level dashboard composition; each financial area owns its own display section. */
export function DashboardScreen() {
  const router = useRouter();
  const data = useDashboardData();
  const signOut = async () => {
    await getSupabaseBrowserClient().auth.signOut();
    router.replace('/sign-in');
  };

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-[1280px] flex-col px-5 sm:px-8">
      {/* Signed-in identity and session action. */}
      <header className="flex min-h-[82px] items-center justify-between border-b border-border">
        <Link
          className="inline-block text-xl font-bold tracking-[-.04em] text-accent no-underline"
          href="/dashboard"
        >
          PaySplit
        </Link>
        <div className="flex items-center gap-2 text-[.9rem] text-muted sm:gap-4 [&>span]:max-w-[130px] [&>span]:overflow-hidden [&>span]:text-ellipsis [&>span]:whitespace-nowrap">
          <span>{data.me.data?.email ?? 'Your account'}</span>
          <Button variant="secondary" onClick={signOut}>
            Sign out
          </Button>
        </div>
      </header>
      {/* Each dashboard area keeps its own API states and available actions. */}
      <section className="py-[54px] [&_h1]:text-[2.8rem] [&_h2]:text-[1.3rem]">
        <p className="text-[.8rem] font-bold uppercase tracking-[.12em] text-accent">
          Your account
        </p>
        <h1 className="my-[18px] max-w-[680px] text-[clamp(2.5rem,7vw,4.5rem)] leading-[1.04] tracking-[-.05em]">
          Dashboard
        </h1>
        {data.me.isLoading ? (
          <p className="text-muted" role="status">
            Loading account…
          </p>
        ) : data.me.error ? (
          <p className="text-[.9rem] text-danger" role="alert">
            {data.me.error.message}
          </p>
        ) : (
          <p className="text-muted">Signed in as {data.me.data?.email}.</p>
        )}
        <CollectionAccountSection
          data={data.collection.data}
          loading={data.collection.isLoading}
          error={data.collection.error?.message}
          onProvision={(identity) => data.provision.mutate(identity)}
          pending={data.provision.isPending}
          mutationError={data.provision.error?.message}
        />
        <KycSummary
          data={data.kyc.data}
          loading={data.kyc.isLoading}
          error={data.kyc.error?.message}
        />
        <WalletSummary
          items={data.wallets.data}
          loading={data.wallets.isLoading}
          error={data.wallets.error?.message}
        />
        <BeneficiarySummary
          items={data.beneficiaries.data}
          loading={data.beneficiaries.isLoading}
          error={data.beneficiaries.error?.message}
        />
        <SplitRuleSummary
          items={data.rules.data}
          loading={data.rules.isLoading}
          error={data.rules.error?.message}
          onPause={(id) => data.pause.mutate(id)}
          pending={data.pause.isPending}
          mutationError={data.pause.error?.message}
        />
        <RecentActivity
          items={data.transactions.data?.items}
          loading={data.transactions.isLoading}
          error={data.transactions.error?.message}
          kycApproved={data.kyc.data?.status === 'APPROVED'}
          onRun={(id) => data.run.mutate(id)}
          runPending={data.run.isPending}
          runError={data.run.error?.message}
        />
      </section>
    </main>
  );
}
