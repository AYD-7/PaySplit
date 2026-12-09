'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { FieldGroup } from '@/components/ui/field-group';
import { splitRuleSchema, type SplitRuleFormValues } from '../schemas/split-rule.schema';
import {
  createSplitRule,
  getBeneficiaryDestinations,
  getWalletDestinations,
} from '../services/split-rules.service';

/** Loads eligible destinations and translates validated form values into the API contract. */
export function SplitRuleForm() {
  const router = useRouter();
  const wallets = useQuery({ queryKey: ['wallets'], queryFn: getWalletDestinations });
  const beneficiaries = useQuery({
    queryKey: ['beneficiaries'],
    queryFn: getBeneficiaryDestinations,
  });
  const form = useForm<SplitRuleFormValues>({
    resolver: zodResolver(splitRuleSchema),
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
  const options = type === 'WALLET' ? (wallets.data ?? []) : (beneficiaries.data ?? []);
  const submit = form.handleSubmit(async (values) => {
    try {
      await createSplitRule(values);
      router.replace('/dashboard');
    } catch (error) {
      form.setError('root.server', {
        message: error instanceof Error ? error.message : 'Rule could not be saved.',
      });
    }
  });

  return (
    <main className="mx-auto min-h-screen w-full max-w-[540px] px-4 py-5 sm:px-6 sm:py-8 [&>.brand]:mb-[38px]">
      <Link
        href="/dashboard"
        className="inline-block text-xl font-bold tracking-[-.04em] text-accent no-underline"
      >
        PaySplit
      </Link>
      <Card>
        <p className="text-[.8rem] font-bold uppercase tracking-[.12em] text-accent">
          Allocation instruction
        </p>
        <h1 className="my-[18px] max-w-[680px] text-[clamp(2.5rem,7vw,4.5rem)] leading-[1.04] tracking-[-.05em]">
          Create split rule
        </h1>
        <p className="text-muted">
          Rules use the original confirmed salary amount for percentages. Priority 1 runs first.
        </p>
        {wallets.isLoading || beneficiaries.isLoading ? (
          <p role="status" className="text-muted">
            Loading destinations…
          </p>
        ) : wallets.error || beneficiaries.error ? (
          <p role="alert" className="text-[.9rem] text-danger">
            {(wallets.error ?? beneficiaries.error)?.message}
          </p>
        ) : (
          <form className="mt-6 grid gap-[9px]" onSubmit={submit} noValidate>
            <FieldGroup>
              <Label htmlFor="name">Rule name</Label>
              <Input id="name" {...form.register('name')} />
              {form.formState.errors.name && (
                <p className="text-[.9rem] text-danger">{form.formState.errors.name.message}</p>
              )}
            </FieldGroup>
            <FieldGroup>
              <Label htmlFor="destinationType">Destination type</Label>
              <select
                className="min-h-11 w-full rounded-[7px] border border-input bg-surface px-3 py-[10px] text-foreground focus:border-accent focus:outline-[3px] focus:outline-ring"
                id="destinationType"
                {...form.register('destinationType')}
              >
                <option value="WALLET">Wallet</option>
                <option value="BENEFICIARY">Beneficiary</option>
              </select>
            </FieldGroup>
            <FieldGroup>
              <Label htmlFor="destinationId">Destination</Label>
              <select
                className="min-h-11 w-full rounded-[7px] border border-input bg-surface px-3 py-[10px] text-foreground focus:border-accent focus:outline-[3px] focus:outline-ring"
                id="destinationId"
                {...form.register('destinationId')}
              >
                <option value="">Choose a destination</option>
                {options.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </FieldGroup>
            {!options.length && (
              <p className="text-muted">
                No destinations available. Add one before creating a rule.
              </p>
            )}
            <FieldGroup>
              <Label htmlFor="method">Allocation method</Label>
              <select
                className="min-h-11 w-full rounded-[7px] border border-input bg-surface px-3 py-[10px] text-foreground focus:border-accent focus:outline-[3px] focus:outline-ring"
                id="method"
                {...form.register('method')}
              >
                <option value="FIXED">Fixed amount</option>
                <option value="PERCENTAGE">Percentage</option>
              </select>
            </FieldGroup>
            <FieldGroup>
              <Label htmlFor="amount">
                {method === 'FIXED' ? 'Amount in naira' : 'Percentage'}
              </Label>
              <Input
                id="amount"
                inputMode="decimal"
                placeholder={method === 'FIXED' ? '1000.00' : '10'}
                {...form.register('amount')}
              />
              {form.formState.errors.amount && (
                <p className="text-[.9rem] text-danger">{form.formState.errors.amount.message}</p>
              )}
            </FieldGroup>
            <FieldGroup>
              <Label htmlFor="priority">Priority (1 is first)</Label>
              <Input id="priority" inputMode="numeric" {...form.register('priority')} />
            </FieldGroup>
            {form.formState.errors.root?.server && (
              <p role="alert" className="text-[.9rem] text-danger">
                {form.formState.errors.root.server.message}
              </p>
            )}
            <Button disabled={form.formState.isSubmitting || !options.length}>
              {form.formState.isSubmitting ? 'Saving…' : 'Save rule'}
            </Button>
          </form>
        )}
      </Card>
    </main>
  );
}
