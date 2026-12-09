'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { apiRequest } from '@/lib/api/client';
const schema = z.object({
  name: z.string().trim().min(1).max(100),
  category: z.string().trim().min(1).max(40),
  bankName: z.string().trim().max(100),
  bankCode: z.string().trim().max(20),
  accountName: z.string().trim().max(100),
  accountNumber: z.string().regex(/^[0-9]{8,20}$/, 'Enter 8 to 20 digits.'),
  narration: z.string().trim().max(100),
});
type Values = z.infer<typeof schema>;
export default function NewBeneficiaryPage() {
  const router = useRouter();
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '',
      category: 'Personal',
      bankName: '',
      bankCode: '',
      accountName: '',
      accountNumber: '',
      narration: '',
    },
  });
  const submit = form.handleSubmit(async (v) => {
    try {
      await apiRequest('/beneficiaries', {
        method: 'POST',
        body: JSON.stringify({ ...v, currency: 'NGN' }),
      });
      router.replace('/dashboard');
    } catch (e) {
      form.setError('root.server', {
        message: e instanceof Error ? e.message : 'Beneficiary could not be saved.',
      });
    }
  });
  return (
    <main className="auth-shell">
      <Link href="/dashboard" className="brand">
        PaySplit
      </Link>
      <section className="auth-card">
        <p className="eyebrow">External destination</p>
        <h1>Add Beneficiary</h1>
        <p className="muted">Account numbers are encrypted by the API and masked in responses.</p>
        <form onSubmit={submit} noValidate>
          {(
            [
              ['name', 'Recipient name'],
              ['category', 'Category'],
              ['bankName', 'Bank name'],
              ['bankCode', 'Bank code'],
              ['accountName', 'Account name'],
              ['accountNumber', 'Account number'],
              ['narration', 'Narration (optional)'],
            ] as const
          ).map(([field, label]) => (
            <div key={field}>
              <label htmlFor={field}>{label}</label>
              <input
                id={field}
                type={field === 'accountNumber' ? 'password' : 'text'}
                inputMode={field === 'accountNumber' ? 'numeric' : undefined}
                autoComplete={field === 'accountNumber' ? 'off' : undefined}
                {...form.register(field)}
              />
              {form.formState.errors[field]?.message && (
                <p className="field-error">{form.formState.errors[field]?.message}</p>
              )}
            </div>
          ))}
          <p className="muted">
            Account-name lookup is not connected yet. Confirm recipient details with your bank
            before saving.
          </p>
          {form.formState.errors.root?.server && (
            <p role="alert" className="form-error">
              {form.formState.errors.root.server.message}
            </p>
          )}
          <button className="primary-button" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? 'Saving…' : 'Save Beneficiary'}
          </button>
        </form>
      </section>
    </main>
  );
}
