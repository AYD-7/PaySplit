import { apiRequest } from '@/lib/api/client';
import type { SplitRuleFormValues } from '../schemas/split-rule.schema';
import { toBasisPoints, toMinorUnits } from '../utils/amount-conversion';

export type SplitDestination = { id: string; name: string };

export function getWalletDestinations() {
  return apiRequest<SplitDestination[]>('/wallets');
}

export function getBeneficiaryDestinations() {
  return apiRequest<SplitDestination[]>('/beneficiaries');
}

export function createSplitRule(values: SplitRuleFormValues) {
  const body = {
    name: values.name,
    destinationType: values.destinationType,
    destinationId: values.destinationId,
    method: values.method,
    priority: Number(values.priority),
    ...(values.method === 'FIXED'
      ? { fixedMinor: toMinorUnits(values.amount ?? '') }
      : { percentageBps: toBasisPoints(values.amount ?? '') }),
  };
  return apiRequest('/split-rules', { method: 'POST', body: JSON.stringify(body) });
}
