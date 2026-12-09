'use client';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';

const schema = z
  .object({
    firstName: z.string().trim().min(1, 'Enter your first name.').max(80),
    lastName: z.string().trim().min(1, 'Enter your last name.').max(80),
    email: z.email('Enter a valid email.'),
    password: z.string().min(8, 'Use at least 8 characters.'),
    confirmPassword: z.string(),
  })
  .refine((v) => v.password === v.confirmPassword, {
    path: ['confirmPassword'],
    message: 'The passwords do not match.',
  });
type Values = z.infer<typeof schema>;
export default function RegisterPage() {
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { firstName: '', lastName: '', email: '', password: '', confirmPassword: '' },
  });
  const submit = form.handleSubmit(async (v) => {
    try {
      const { data, error } = await getSupabaseBrowserClient().auth.signUp({
        email: v.email,
        password: v.password,
        options: {
          data: { first_name: v.firstName, last_name: v.lastName },
          emailRedirectTo: window.location.origin + '/auth/callback',
        },
      });
      if (error) throw error;
      form.setError('root.server', {
        message: data.session
          ? 'Account created. Continue to sign in.'
          : 'Check your email to verify your address, then sign in.',
      });
    } catch (e) {
      form.setError('root.server', {
        message: e instanceof Error ? e.message : 'Registration could not be completed.',
      });
    }
  });
  return (
    <main className="auth-shell">
      <Link className="brand" href="/">
        PaySplit
      </Link>
      <section className="auth-card">
        <p className="eyebrow">Create your account</p>
        <h1>Get started</h1>
        <p className="muted">Your password is managed by Supabase Auth.</p>
        <form onSubmit={submit} noValidate>
          <label htmlFor="firstName">First name</label>
          <input id="firstName" autoComplete="given-name" {...form.register('firstName')} />
          {form.formState.errors.firstName && (
            <p className="field-error">{form.formState.errors.firstName.message}</p>
          )}
          <label htmlFor="lastName">Last name</label>
          <input id="lastName" autoComplete="family-name" {...form.register('lastName')} />
          {form.formState.errors.lastName && (
            <p className="field-error">{form.formState.errors.lastName.message}</p>
          )}
          <label htmlFor="email">Email</label>
          <input id="email" type="email" autoComplete="email" {...form.register('email')} />
          {form.formState.errors.email && (
            <p className="field-error">{form.formState.errors.email.message}</p>
          )}
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            autoComplete="new-password"
            {...form.register('password')}
          />
          {form.formState.errors.password && (
            <p className="field-error">{form.formState.errors.password.message}</p>
          )}
          <label htmlFor="confirmPassword">Confirm password</label>
          <input
            id="confirmPassword"
            type="password"
            autoComplete="new-password"
            {...form.register('confirmPassword')}
          />
          {form.formState.errors.confirmPassword && (
            <p className="field-error">{form.formState.errors.confirmPassword.message}</p>
          )}
          {form.formState.errors.root?.server && (
            <p className="form-error" role="status">
              {form.formState.errors.root.server.message}
            </p>
          )}
          <button className="primary-button" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? 'Creating account…' : 'Create account'}
          </button>
        </form>
        <p className="auth-links">
          Already registered? <Link href="/sign-in">Sign in</Link>
        </p>
      </section>
    </main>
  );
}
