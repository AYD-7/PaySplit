'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { FieldGroup } from '@/components/ui/field-group';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { apiRequest } from '@/lib/api/client';
import { signInSchema, type SignInValues } from '@/features/auth/schemas/sign-in.schema';

export default function SignInPage() {
  const router = useRouter();

  const form = useForm<SignInValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: '', password: '' },
  });

  // Authenticate with Supabase, verify the resulting token through the API, and then redirect.
  const submit = form.handleSubmit(async (values) => {
    try {
      const { error } = await getSupabaseBrowserClient().auth.signInWithPassword(values);

      if (error) {
        throw error;
      }

      await apiRequest('/auth/me');

      router.replace('/dashboard');
    } catch (error) {
      form.setError('root.server', {
        message: error instanceof Error ? error.message : 'Sign in could not be completed.',
      });
    }
  });

  return (
    <main className="mx-auto min-h-screen w-full max-w-[540px] px-4 py-5 sm:px-6 sm:py-8 [&>.brand]:mb-[38px]">
      {/* Brand identity and return navigation. */}
      <Link
        className="inline-block text-xl font-bold tracking-[-.04em] text-accent no-underline"
        href="/"
      >
        PaySplit
      </Link>

      {/* Credentials form and validation feedback. */}
      <Card>
        <p className="text-[.8rem] font-bold uppercase tracking-[.12em] text-accent">
          Welcome back
        </p>

        <h1 className="my-4.5 max-w-[680px] text-[clamp(2.5rem,7vw,4.5rem)] leading-[1.04] tracking-[-.05em]">
          Sign in
        </h1>

        <p className="text-muted">Use your verified PaySplit account.</p>

        <form className="mt-6 grid gap-2.25" onSubmit={submit} noValidate>
          {/* Email field and its inline validation state. */}
          <FieldGroup>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              {...form.register('email')}
              aria-invalid={!!form.formState.errors.email}
            />
            {form.formState.errors.email && (
              <p className="text-[.9rem] text-danger">{form.formState.errors.email.message}</p>
            )}
          </FieldGroup>

          {/* Password field and its inline validation state. */}
          <FieldGroup>
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              {...form.register('password')}
              aria-invalid={!!form.formState.errors.password}
            />
            {form.formState.errors.password && (
              <p className="text-[.9rem] text-danger">{form.formState.errors.password.message}</p>
            )}
          </FieldGroup>

          {/* Authentication errors come from Supabase or the API session check. */}
          {form.formState.errors.root?.server && (
            <p className="text-[.9rem] text-danger" role="alert">
              {form.formState.errors.root.server.message}
            </p>
          )}

          {/* The submit action remains disabled while authentication is in flight. */}
          <Button disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? 'Signing in…' : 'Sign in'}
          </Button>
        </form>

        {/* Registration and recovery navigation. */}
        <div className="mt-[22px] flex flex-col gap-[13px] text-[.92rem] text-muted [&_a]:font-semibold [&_a]:text-accent">
          <Link href="/recover">Forgot password?</Link>
          <span>
            New to PaySplit? <Link href="/register">Create an account</Link>
          </span>
        </div>
      </Card>
    </main>
  );
}
