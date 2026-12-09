'use client';

import Link from 'next/link';
import Script from 'next/script';
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/api/client';

type WidgetConfig = { appId: string; publicKey: string; widgetId: string };
type KycStatus = {
  id: string | null;
  status: string;
  identityType?: string | null;
  failureCode?: string | null;
  providerConfigured: boolean;
};
type Submission = { id: string; status: string; providerReference: string; widget: WidgetConfig };
type ConnectOptions = {
  app_id: string;
  p_key: string;
  type: 'custom';
  config: { widget_id: string };
  reference_id: string;
  metadata: { verification_id: string };
  onSuccess: () => void;
  onError: () => void;
  onClose: () => void;
};
type ConnectInstance = { setup(): void; open(): void };

declare global {
  interface Window {
    Connect?: new (options: ConnectOptions) => ConnectInstance;
  }
}

export default function KycPage() {
  const cache = useQueryClient();
  const [identityType, setIdentityType] = useState('NIN');
  const [consent, setConsent] = useState(false);
  const [submission, setSubmission] = useState<Submission | null>(null);
  const [widgetReady, setWidgetReady] = useState(false);
  const [message, setMessage] = useState('');
  const status = useQuery({
    queryKey: ['kyc-status'],
    queryFn: () => apiRequest<KycStatus>('/kyc/status'),
    refetchInterval: (query) =>
      ['IN_PROGRESS', 'PENDING', 'REVIEW', 'REQUIRES_REVIEW'].includes(
        query.state.data?.status ?? '',
      )
        ? 5000
        : false,
  });
  const start = useMutation({
    mutationFn: () =>
      apiRequest<Submission>('/kyc/submissions', {
        method: 'POST',
        body: JSON.stringify({ consent: true, identityType }),
      }),
    onSuccess: (result) => {
      setSubmission(result);
      setMessage(
        'The secure Dojah verification flow is ready. Identity details are entered directly in Dojah.',
      );
      void cache.invalidateQueries({ queryKey: ['kyc-status'] });
    },
  });
  const refresh = useMutation({
    mutationFn: (id: string) =>
      apiRequest<KycStatus>(`/kyc/submissions/${encodeURIComponent(id)}/refresh`, {
        method: 'POST',
      }),
    onSuccess: (result) => {
      setMessage(
        result.status === 'APPROVED'
          ? 'Dojah verified the required checks.'
          : `Provider result received: ${result.status}. Approval requires all configured checks.`,
      );
      void cache.invalidateQueries({ queryKey: ['kyc-status'] });
    },
    onError: () => {
      setMessage(
        'The widget closed. PaySplit is waiting for Dojah’s signed result; this does not mark you as approved.',
      );
      void cache.invalidateQueries({ queryKey: ['kyc-status'] });
    },
  });

  function openWidget() {
    if (!submission || !widgetReady || !window.Connect) return;
    const connect = new window.Connect({
      app_id: submission.widget.appId,
      p_key: submission.widget.publicKey,
      type: 'custom',
      config: { widget_id: submission.widget.widgetId },
      reference_id: submission.providerReference,
      metadata: { verification_id: submission.id },
      onSuccess: () => {
        setMessage('Dojah finished its hosted flow. Confirming the result with the server…');
        refresh.mutate(submission.id);
      },
      onError: () =>
        setMessage('Dojah could not complete the flow. Your identity status has not changed.'),
      onClose: () =>
        setMessage(
          'The hosted flow closed. Your status changes only after PaySplit receives a verified provider result.',
        ),
    });
    connect.setup();
    connect.open();
  }

  const current = status.data?.status ?? 'NOT_STARTED';
  const isActive = ['IN_PROGRESS', 'PENDING', 'REVIEW', 'REQUIRES_REVIEW'].includes(current);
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
        <p className="eyebrow">Identity verification</p>
        <h1>Verify your identity</h1>
        <p className="summary">
          PaySplit uses Dojah’s hosted flow for identity details and document capture. PaySplit
          stores your consent and verification status; identity numbers and document images are sent
          directly to Dojah.
        </p>
        {status.isLoading ? (
          <p className="muted" role="status">
            Loading verification status…
          </p>
        ) : status.error ? (
          <p className="form-error" role="alert">
            {status.error.message}
          </p>
        ) : (
          <div className="empty-state">
            <strong>Current status: {current.replaceAll('_', ' ')}</strong>
            <p>
              {current === 'APPROVED'
                ? 'Required identity checks are approved.'
                : current === 'REJECTED'
                  ? 'The provider rejected a required check. You can submit a new attempt.'
                  : current === 'FAILED'
                    ? 'The provider flow failed or was abandoned. You can retry.'
                    : current === 'PENDING' || current === 'REVIEW' || current === 'REQUIRES_REVIEW'
                      ? 'Your result is pending review. Financial execution remains blocked.'
                      : current === 'IN_PROGRESS'
                        ? 'Complete or resume the hosted provider flow.'
                        : 'Submit consent to begin the provider flow.'}
            </p>
            {status.data?.failureCode && <p>Reason code: {status.data.failureCode}</p>}
          </div>
        )}
        {!status.isLoading &&
          !status.error &&
          current !== 'APPROVED' &&
          !status.data?.providerConfigured && (
            <p className="form-error" role="alert">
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
              className="auth-card"
              onSubmit={(event) => {
                event.preventDefault();
                start.mutate();
              }}
              noValidate
            >
              <label htmlFor="identityType">Identity document type</label>
              <select
                id="identityType"
                value={identityType}
                onChange={(event) => setIdentityType(event.target.value)}
              >
                <option value="NIN">National Identification Number (NIN)</option>
                <option value="BVN">Bank Verification Number (BVN)</option>
                <option value="PASSPORT">Passport</option>
                <option value="DRIVERS_LICENSE">Driver’s licence</option>
              </select>
              <label>
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(event) => setConsent(event.target.checked)}
                />{' '}
                I consent to Dojah processing my identity information for verification.
              </label>
              {start.error && (
                <p className="form-error" role="alert">
                  {start.error.message}
                </p>
              )}
              <button className="primary-button" disabled={!consent || start.isPending}>
                {start.isPending ? 'Preparing secure flow…' : 'Continue to Dojah'}
              </button>
            </form>
          )}
        {submission && current !== 'APPROVED' && (
          <div className="empty-state">
            <strong>Secure provider flow</strong>
            <p>Verification reference: {submission.providerReference}</p>
            <p>
              Identity data is handled inside Dojah’s hosted widget. PaySplit does not store the
              widget response.
            </p>
            {message && <p role="status">{message}</p>}
            <button
              className="primary-button"
              disabled={!widgetReady || refresh.isPending}
              onClick={openWidget}
            >
              {widgetReady ? 'Open verification' : 'Loading secure verification…'}
            </button>
            {refresh.error && (
              <p className="muted">
                The provider result could not be retrieved. PaySplit still awaits the signed
                webhook.
              </p>
            )}
            <Script
              src="https://widget.dojah.io/widget.js"
              strategy="afterInteractive"
              onReady={() => setWidgetReady(true)}
              onError={() =>
                setMessage(
                  'Dojah’s hosted widget could not load. No verification status has changed.',
                )
              }
            />
          </div>
        )}
        {message && !submission && (
          <p className="muted" role="status">
            {message}
          </p>
        )}
        {isActive && (
          <p className="muted" role="status">
            Status updates arrive from the provider and are confirmed server-side. Financial
            execution remains disabled until approval.
          </p>
        )}
      </section>
    </main>
  );
}
