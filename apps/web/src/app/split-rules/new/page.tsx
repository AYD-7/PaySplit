'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { apiRequest } from '@/lib/api/client';
type Destination = { id: string; name: string };
const schema = z
  .object({
    name: z.string().trim().min(1).max(80),
    destinationType: z.enum(['WALLET', 'BENEFICIARY']),
    destinationId: z.string().min(1),
    method: z.enum(['FIXED', 'PERCENTAGE']),
    amount: z.string().optional(),
    priority: z.string().regex(/^[1-9][0-9]{0,3}$/),
  })
  .superRefine((v, ctx) => {
    if (v.method === 'FIXED' && !/^(?:0|[1-9][0-9]*)(?:\.[0-9]{1,2})?$/.test(v.amount ?? ''))
      ctx.addIssue({
        code: 'custom',
        path: ['amount'],
        message: 'Enter a positive amount with up to two decimal places.',
      });
    if (v.method === 'PERCENTAGE' && !/^(?:0|[1-9][0-9]?)(?:\.[0-9]{1,2})?$/.test(v.amount ?? ''))
      ctx.addIssue({
        code: 'custom',
        path: ['amount'],
        message: 'Enter a percentage from 0.01 to 100.',
      });
  });
type Values = z.infer<typeof schema>;
function minor(v: string) {
  const [w, f = ''] = v.split('.');
  return (BigInt(w) * BigInt(100) + BigInt((f + '00').slice(0, 2))).toString();
}
function bps(v: string) {
  const [w, f = ''] = v.split('.');
  return Number(w) * 100 + Number((f + '00').slice(0, 2));
}
export default function NewRulePage() {
  const router = useRouter();
  const wallets = useQuery({
    queryKey: ['wallets'],
    queryFn: () => apiRequest<Destination[]>('/wallets'),
  });
  const people = useQuery({
    queryKey: ['beneficiaries'],
    queryFn: () => apiRequest<Destination[]>('/beneficiaries'),
  });
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '',
      destinationType: 'WALLET',
      destinationId: '',
      method: 'FIXED',
      amount: '',
      priority: '1',
    },
  });
  const type = useWatch({ control: form.control, name: 'destinationType' });
  const method = useWatch({ control: form.control, name: 'method' });
  const options = type === 'WALLET' ? (wallets.data ?? []) : (people.data ?? []);
  const submit = form.handleSubmit(async (v) => {
    try {
      const body = {
        name: v.name,
        destinationType: v.destinationType,
        destinationId: v.destinationId,
        method: v.method,
        priority: Number(v.priority),
        ...(v.method === 'FIXED'
          ? { fixedMinor: minor(v.amount ?? '') }
          : { percentageBps: bps(v.amount ?? '') }),
      };
      await apiRequest('/split-rules', { method: 'POST', body: JSON.stringify(body) });
      router.replace('/dashboard');
    } catch (e) {
      form.setError('root.server', {
        message: e instanceof Error ? e.message : 'Rule could not be saved.',
      });
    }
  });
  return (
    <main className="auth-shell">
      <Link href="/dashboard" className="brand">
        PaySplit
      </Link>
      <section className="auth-card">
        <p className="eyebrow">Allocation instruction</p>
        <h1>Create split rule</h1>
        <p className="muted">
          Rules use the original confirmed salary amount for percentages. Priority 1 runs first.
        </p>
        {wallets.isLoading || people.isLoading ? (
          <p role="status" className="muted">
            Loading destinations…
          </p>
        ) : (
          <form onSubmit={submit} noValidate>
            <label htmlFor="name">Rule name</label>
            <input id="name" {...form.register('name')} />
            {form.formState.errors.name && (
              <p className="field-error">{form.formState.errors.name.message}</p>
            )}
            <label htmlFor="destinationType">Destination type</label>
            <select id="destinationType" {...form.register('destinationType')}>
              <option value="WALLET">Wallet</option>
              <option value="BENEFICIARY">Beneficiary</option>
            </select>
            <label htmlFor="destinationId">Destination</label>
            <select id="destinationId" {...form.register('destinationId')}>
              <option value="">Choose a destination</option>
              {options.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.name}
                </option>
              ))}
            </select>
            {!options.length && (
              <p className="muted">No destinations available. Add one before creating a rule.</p>
            )}
            <label htmlFor="method">Allocation method</label>
            <select id="method" {...form.register('method')}>
              <option value="FIXED">Fixed amount</option>
              <option value="PERCENTAGE">Percentage</option>
            </select>
            <label htmlFor="amount">{method === 'FIXED' ? 'Amount in naira' : 'Percentage'}</label>
            <input
              id="amount"
              inputMode="decimal"
              placeholder={method === 'FIXED' ? '1000.00' : '10'}
              {...form.register('amount')}
            />
            {form.formState.errors.amount && (
              <p className="field-error">{form.formState.errors.amount.message}</p>
            )}
            <label htmlFor="priority">Priority (1 is first)</label>
            <input id="priority" inputMode="numeric" {...form.register('priority')} />
            {form.formState.errors.root?.server && (
              <p role="alert" className="form-error">
                {form.formState.errors.root.server.message}
              </p>
            )}
            <button
              className="primary-button"
              disabled={form.formState.isSubmitting || !options.length}
            >
              {form.formState.isSubmitting ? 'Saving…' : 'Save rule'}
            </button>
          </form>
        )}
      </section>
    </main>
  );
}
