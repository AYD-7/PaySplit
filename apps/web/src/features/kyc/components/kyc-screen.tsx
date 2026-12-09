'use client';

import Link from 'next/link';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { DojahVerification } from './dojah-verification';
import { useKycWorkflow } from '../hooks/use-kyc-workflow';
import type { KycSubmission } from '../types';

const pendingStatuses = ['IN_PROGRESS', 'PENDING', 'REVIEW', 'REQUIRES_REVIEW'];

/** Presents server-owned verification status and collects consent before opening Dojah. */
export function KycScreen() {
  const { status, start, refresh } = useKycWorkflow();
  const [identityType, setIdentityType] = useState('NIN');
  const [consent, setConsent] = useState(false);
  const [submission, setSubmission] = useState<KycSubmission | null>(null);
  const [message, setMessage] = useState('');
  const current = status.data?.status ?? 'NOT_STARTED';
  const isActive = pendingStatuses.includes(current);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-[1280px] flex-col px-5 sm:px-8">
      {/* Provider onboarding remains within the authenticated dashboard shell. */}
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
      {/* Status and eligibility always come from the API. */}
      <section className="py-[54px] [&_h1]:text-[2.8rem] [&_h2]:text-[1.3rem]">
        <p className="text-[.8rem] font-bold uppercase tracking-[.12em] text-accent">
          Identity verification
        </p>
        <h1 className="my-[18px] max-w-[680px] text-[clamp(2.5rem,7vw,4.5rem)] leading-[1.04] tracking-[-.05em]">
          Verify your identity
        </h1>
        <p className="max-w-[590px] text-[1.1rem] leading-[1.7] text-muted">
          PaySplit uses Dojah’s hosted flow for identity details and document capture. PaySplit
          stores your consent and verification status; identity numbers and document images are sent
          directly to Dojah.
        </p>
        {status.isLoading ? (
          <p className="text-muted" role="status">
            Loading verification status…
          </p>
        ) : status.error ? (
          <p className="text-[.9rem] text-danger" role="alert">
            {status.error.message}
          </p>
        ) : (
          <KycStatusPanel status={current} failureCode={status.data?.failureCode} />
        )}
        {!status.isLoading &&
          !status.error &&
          current !== 'APPROVED' &&
          !status.data?.providerConfigured && (
            <p className="text-[.9rem] text-danger" role="alert">
              Dojah sandbox is not configured. Contact support; this page cannot approve identity on
              its own.
            </p>
          )}
        {!status.isLoading &&
          !status.error &&
          current !== 'APPROVED' &&
          status.data?.providerConfigured &&
          !submission && (
            <form
              className="grid gap-[9px] rounded-xl border border-border bg-surface p-6 shadow-[0_12px_40px_#17211d0a] sm:p-8 [&_label]:mt-2 [&_label]:text-[.93rem] [&_label]:font-semibold"
              onSubmit={(event) => {
                event.preventDefault();
                start.mutate(identityType, {
                  onSuccess: (result) => {
                    setSubmission(result);
                    setMessage(
                      'The secure Dojah verification flow is ready. Identity details are entered directly in Dojah.',
                    );
                  },
                });
              }}
              noValidate
            >
              {/* Identity type selection and consent are submitted to the API before widget access. */}
              <Label htmlFor="identityType">Identity document type</Label>
              <select
                className="min-h-11 w-full rounded-[7px] border border-input bg-surface px-3 py-[10px] text-foreground focus:border-accent focus:outline-[3px] focus:outline-ring"
                id="identityType"
                value={identityType}
                onChange={(event) => setIdentityType(event.target.value)}
              >
                <option value="NIN">National Identification Number (NIN)</option>
                <option value="BVN">Bank Verification Number (BVN)</option>
                <option value="PASSPORT">Passport</option>
                <option value="DRIVERS_LICENSE">Driver’s licence</option>
              </select>
              <Label>
                <input
                  className="size-4 accent-accent"
                  type="checkbox"
                  checked={consent}
                  onChange={(event) => setConsent(event.target.checked)}
                />{' '}
                I consent to Dojah processing my identity information for verification.
              </Label>
              {start.error && (
                <p className="text-[.9rem] text-danger" role="alert">
                  {start.error.message}
                </p>
              )}
              <Button disabled={!consent || start.isPending}>
                {start.isPending ? 'Preparing secure flow…' : 'Continue to Dojah'}
              </Button>
            </form>
          )}
        {submission && current !== 'APPROVED' && (
          <div className="my-7 rounded-[10px] border border-border bg-surface px-5 py-[18px] leading-[1.6] text-muted [&>strong]:block [&>strong]:text-foreground [&>p:last-child]:mb-0">
            <strong>Secure provider flow</strong>
            <p>Verification reference: {submission.providerReference}</p>
            <p>
              Identity data is handled inside Dojah’s hosted widget. PaySplit does not store the
              widget response.
            </p>
            {message && <p role="status">{message}</p>}
            <DojahVerification
              submission={submission}
              onMessage={setMessage}
              onSuccess={() =>
                refresh.mutate(submission.id, {
                  onSuccess: (result) =>
                    setMessage(
                      result.status === 'APPROVED'
                        ? 'Dojah verified the required checks.'
                        : `Provider result received: ${result.status}. Approval requires all configured checks.`,
                    ),
                  onError: () =>
                    setMessage(
                      'The widget closed. PaySplit is waiting for Dojah’s signed result; this does not mark you as approved.',
                    ),
                })
              }
            />
            {refresh.error && (
              <p className="text-muted">
                The provider result could not be retrieved. PaySplit still awaits the signed
                webhook.
              </p>
            )}
          </div>
        )}
        {message && !submission && (
          <p className="text-muted" role="status">
            {message}
          </p>
        )}
        {isActive && (
          <p className="text-muted" role="status">
            Status updates arrive from the provider and are confirmed server-side. Financial
            execution remains disabled until approval.
          </p>
        )}
      </section>
    </main>
  );
}

function KycStatusPanel({ status, failureCode }: { status: string; failureCode?: string | null }) {
  const description =
    status === 'APPROVED'
      ? 'Required identity checks are approved.'
      : status === 'REJECTED'
        ? 'The provider rejected a required check. You can submit a new attempt.'
        : status === 'FAILED'
          ? 'The provider flow failed or was abandoned. You can retry.'
          : ['PENDING', 'REVIEW', 'REQUIRES_REVIEW'].includes(status)
            ? 'Your result is pending review. Financial execution remains blocked.'
            : status === 'IN_PROGRESS'
              ? 'Complete or resume the hosted provider flow.'
              : 'Submit consent to begin the provider flow.';
  return (
    <div className="my-7 rounded-[10px] border border-border bg-surface px-5 py-[18px] leading-[1.6] text-muted [&>strong]:block [&>strong]:text-foreground [&>p:last-child]:mb-0">
      <strong>Current status: {status.replaceAll('_', ' ')}</strong>
      <p>{description}</p>
      {failureCode && <p>Reason code: {failureCode}</p>}
    </div>
  );
}
