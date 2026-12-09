'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Session } from '@supabase/supabase-js';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
const emailSchema = z.object({ email: z.email() });
const passwordSchema = z
  .object({ password: z.string().min(8), confirmPassword: z.string() })
  .refine((v) => v.password === v.confirmPassword, {
    path: ['confirmPassword'],
    message: 'The passwords do not match.',
  });
type EmailValues = z.infer<typeof emailSchema>;
type PasswordValues = z.infer<typeof passwordSchema>;
export default function RecoverPage() {
  const router = useRouter();
  const [recovery, setRecovery] = useState(false);
  const [updated, setUpdated] = useState(false);
  const emailForm = useForm<EmailValues>({
    resolver: zodResolver(emailSchema),
    defaultValues: { email: '' },
  });
  const passwordForm = useForm<PasswordValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { password: '', confirmPassword: '' },
  });
  useEffect(() => {
    getSupabaseBrowserClient()
      .auth.getSession()
      .then(({ data }: { data: { session: Session | null } }) => setRecovery(!!data.session));
  }, []);
  const send = emailForm.handleSubmit(async ({ email }) => {
    try {
      const { error } = await getSupabaseBrowserClient().auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin + '/auth/callback?next=/recover',
      });
      if (error) throw error;
      emailForm.setError('root.server', {
        message: 'If the address is registered, password reset instructions will arrive by email.',
      });
    } catch (e) {
      emailForm.setError('root.server', {
        message: e instanceof Error ? e.message : 'A reset link could not be sent.',
      });
    }
  });
  const update = passwordForm.handleSubmit(async ({ password }) => {
    try {
      const { error } = await getSupabaseBrowserClient().auth.updateUser({ password });
      if (error) throw error;
      await getSupabaseBrowserClient().auth.signOut();
      setUpdated(true);
      router.replace('/sign-in?password_updated=1');
    } catch (e) {
      passwordForm.setError('root.server', {
        message: e instanceof Error ? e.message : 'Password could not be updated.',
      });
    }
  });
  return (
    <main className="auth-shell">
      <Link className="brand" href="/">
        PaySplit
      </Link>
      <section className="auth-card">
        <p className="eyebrow">Account recovery</p>
        <h1>{recovery ? 'Choose a new password' : 'Reset password'}</h1>
        {updated ? (
          <p className="form-success" role="status">
            Password updated. Sign in with your new password.
          </p>
        ) : recovery ? (
          <>
            <p className="muted">Choose a new password for your account.</p>
            <form onSubmit={update} noValidate>
              <label htmlFor="password">New password</label>
              <input
                id="password"
                type="password"
                autoComplete="new-password"
                {...passwordForm.register('password')}
              />
              {passwordForm.formState.errors.password && (
                <p className="field-error">{passwordForm.formState.errors.password.message}</p>
              )}
              <label htmlFor="confirmPassword">Confirm password</label>
              <input
                id="confirmPassword"
                type="password"
                autoComplete="new-password"
                {...passwordForm.register('confirmPassword')}
              />
              {passwordForm.formState.errors.confirmPassword && (
                <p className="field-error">
                  {passwordForm.formState.errors.confirmPassword.message}
                </p>
              )}
              {passwordForm.formState.errors.root?.server && (
                <p className="form-error" role="alert">
                  {passwordForm.formState.errors.root.server.message}
                </p>
              )}
              <button className="primary-button" disabled={passwordForm.formState.isSubmitting}>
                Update password
              </button>
            </form>
          </>
        ) : (
          <>
            <p className="muted">
              Supabase will send a recovery link if the address is registered.
            </p>
            <form onSubmit={send} noValidate>
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                {...emailForm.register('email')}
              />
              {emailForm.formState.errors.email && (
                <p className="field-error">{emailForm.formState.errors.email.message}</p>
              )}
              {emailForm.formState.errors.root?.server && (
                <p className="form-success" role="status">
                  {emailForm.formState.errors.root.server.message}
                </p>
              )}
              <button className="primary-button" disabled={emailForm.formState.isSubmitting}>
                Send reset link
              </button>
            </form>
          </>
        )}
        <p className="auth-links">
          <Link href="/sign-in">Return to sign in</Link>
        </p>
      </section>
    </main>
  );
}
