import { apiRequest } from '@/lib/api/client';
import type { BeneficiaryFormValues } from '../schemas/beneficiary.schema';

export function createBeneficiary(values: BeneficiaryFormValues) {
  return apiRequest('/beneficiaries', {
    method: 'POST',
    body: JSON.stringify({ ...values, currency: 'NGN' }),
  });
}
