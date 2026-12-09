'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { apiRequest } from '@/lib/api/client';
const money = z
  .string()
  .regex(/^(?:0|[1-9][0-9]*)(?:\.[0-9]{1,2})?$/, 'Enter an amount with up to two decimal places.')
  .optional()
  .or(z.literal(''));
const schema = z.object({
  name: z.string().trim().min(1).max(80),
  category: z.string().trim().min(1).max(40),
  description: z.string().max(500),
  target: money,
});
type Values = z.infer<typeof schema>;
function toMinor(value: string) {
  const [whole, fraction = ''] = value.split('.');
  return (BigInt(whole || '0') * BigInt(100) + BigInt((fraction + '00').slice(0, 2))).toString();
}
export default function NewWalletPage() {
  const router = useRouter();
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', category: 'Savings', description: '', target: '' },
  });
  const submit = form.handleSubmit(async (v) => {
    try {
      const target = v.target ? toMinor(v.target) : undefined;
      if (target === '0') throw new Error('Target must be greater than zero.');
      await apiRequest('/wallets', {
        method: 'POST',
        body: JSON.stringify({
          name: v.name,
          category: v.category,
          description: v.description || undefined,
          targetMinor: target,
          currency: 'NGN',
        }),
      });
      router.replace('/dashboard');
    } catch (e) {
      form.setError('root.server', {
        message: e instanceof Error ? e.message : 'Wallet could not be saved.',
      });
    }
  });
  return (
    <main className="auth-shell">
      <Link href="/dashboard" className="brand">
        PaySplit
      </Link>
      <section className="auth-card">
        <p className="eyebrow">Savings destination</p>
        <h1>Create Wallet</h1>
        <p className="muted">A target is a guide only. It does not lock the Wallet balance.</p>
        <form onSubmit={submit} noValidate>
          <label htmlFor="name">Wallet name</label>
          <input id="name" maxLength={80} {...form.register('name')} />
          {form.formState.errors.name && (
            <p className="field-error">{form.formState.errors.name.message}</p>
          )}
          <label htmlFor="category">Category</label>
          <input id="category" maxLength={40} {...form.register('category')} />
          <label htmlFor="description">Description (optional)</label>
          <textarea id="description" rows={3} maxLength={500} {...form.register('description')} />
          <label htmlFor="target">Target amount in naira (optional)</label>
          <input id="target" inputMode="decimal" placeholder="0.00" {...form.register('target')} />
          {form.formState.errors.target && (
            <p className="field-error">{form.formState.errors.target.message}</p>
          )}
          {form.formState.errors.root?.server && (
            <p role="alert" className="form-error">
              {form.formState.errors.root.server.message}
            </p>
          )}
          <button className="primary-button" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? 'Saving…' : 'Save Wallet'}
          </button>
        </form>
      </section>
    </main>
  );
}
