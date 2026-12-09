'use client';

import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { FieldGroup } from '@/components/ui/field-group';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import {
  registrationSchema,
  type RegistrationValues,
} from '@/features/auth/schemas/registration.schema';

export default function RegisterPage() {
  const form = useForm<RegistrationValues>({
    resolver: zodResolver(registrationSchema),
    defaultValues: { firstName: '', lastName: '', email: '', password: '', confirmPassword: '' },
  });

  // Create the account with Supabase; the application API remains responsible for financial access.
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
    <main className="mx-auto min-h-screen w-full max-w-[540px] px-4 py-5 sm:px-6 sm:py-8 [&>.brand]:mb-[38px]">
      {/* Brand navigation back to the public landing page. */}
      <Link
        className="inline-block text-xl font-bold tracking-[-.04em] text-accent no-underline"
        href="/"
      >
        PaySplit
      </Link>
      <Card>
        {/* Account fields and client-side validation. */}
        <p className="text-[.8rem] font-bold uppercase tracking-[.12em] text-accent">
          Create your account
        </p>
        <h1 className="my-[18px] max-w-[680px] text-[clamp(2.5rem,7vw,4.5rem)] leading-[1.04] tracking-[-.05em]">
          Get started
        </h1>
        <p className="text-muted">Your password is managed by Supabase Auth.</p>
        <form className="mt-6 grid gap-[9px]" onSubmit={submit} noValidate>
          {/* Each input and its field error remain in one visual group. */}
          <FieldGroup>
            <Label htmlFor="firstName">First name</Label>
            <Input id="firstName" autoComplete="given-name" {...form.register('firstName')} />
            {form.formState.errors.firstName && (
              <p className="text-[.9rem] text-danger">{form.formState.errors.firstName.message}</p>
            )}
          </FieldGroup>
          <FieldGroup>
            <Label htmlFor="lastName">Last name</Label>
            <Input id="lastName" autoComplete="family-name" {...form.register('lastName')} />
            {form.formState.errors.lastName && (
              <p className="text-[.9rem] text-danger">{form.formState.errors.lastName.message}</p>
            )}
          </FieldGroup>
          <FieldGroup>
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" autoComplete="email" {...form.register('email')} />
            {form.formState.errors.email && (
              <p className="text-[.9rem] text-danger">{form.formState.errors.email.message}</p>
            )}
          </FieldGroup>
          <FieldGroup>
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              autoComplete="new-password"
              {...form.register('password')}
            />
            {form.formState.errors.password && (
              <p className="text-[.9rem] text-danger">{form.formState.errors.password.message}</p>
            )}
          </FieldGroup>
          <FieldGroup>
            <Label htmlFor="confirmPassword">Confirm password</Label>
            <Input
              id="confirmPassword"
              type="password"
              autoComplete="new-password"
              {...form.register('confirmPassword')}
            />
            {form.formState.errors.confirmPassword && (
              <p className="text-[.9rem] text-danger">
                {form.formState.errors.confirmPassword.message}
              </p>
            )}
          </FieldGroup>
          {/* Supabase confirms whether the address needs email verification. */}
          {form.formState.errors.root?.server && (
            <p className="text-[.9rem] text-danger" role="status">
              {form.formState.errors.root.server.message}
            </p>
          )}
          <Button disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? 'Creating account…' : 'Create account'}
          </Button>
        </form>
        {/* Existing-user navigation. */}
        <p className="mt-[22px] flex flex-col gap-[13px] text-[.92rem] text-muted [&_a]:font-semibold [&_a]:text-accent">
          Already registered? <Link href="/sign-in">Sign in</Link>
        </p>
      </Card>
    </main>
  );
}
