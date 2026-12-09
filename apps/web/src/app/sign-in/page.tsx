'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { apiRequest } from '@/lib/api/client';

const schema = z.object({ email: z.email(), password: z.string().min(8) });
type Values = z.infer<typeof schema>;
export default function SignInPage() {
  const router = useRouter();
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '' },
  });
  const submit = form.handleSubmit(async (values) => {
    try {
      const { error } = await getSupabaseBrowserClient().auth.signInWithPassword(values);
      if (error) throw error;
      await apiRequest('/auth/me');
      router.replace('/dashboard');
    } catch (error) {
      form.setError('root.server', {
        message: error instanceof Error ? error.message : 'Sign in could not be completed.',
      });
    }
  });
  return (
    <main className="auth-shell">
      <Link className="brand" href="/">
        PaySplit
      </Link>
      <section className="auth-card">
        <p className="eyebrow">Welcome back</p>
        <h1>Sign in</h1>
        <p className="muted">Use your verified PaySplit account.</p>
        <form onSubmit={submit} noValidate>
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            {...form.register('email')}
            aria-invalid={!!form.formState.errors.email}
          />
          {form.formState.errors.email && (
            <p className="field-error">{form.formState.errors.email.message}</p>
          )}
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            {...form.register('password')}
            aria-invalid={!!form.formState.errors.password}
          />
          {form.formState.errors.password && (
            <p className="field-error">{form.formState.errors.password.message}</p>
          )}
          {form.formState.errors.root?.server && (
            <p className="form-error" role="alert">
              {form.formState.errors.root.server.message}
            </p>
          )}
          <button className="primary-button" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
        <div className="auth-links">
          <Link href="/recover">Forgot password?</Link>
          <span>
            New to PaySplit? <Link href="/register">Create an account</Link>
          </span>
        </div>
      </section>
    </main>
  );
}
