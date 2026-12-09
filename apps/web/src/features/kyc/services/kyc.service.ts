import { apiRequest } from '@/lib/api/client';
import type { KycStatus, KycSubmission } from '../types';

export function getKycStatus() {
  return apiRequest<KycStatus>('/kyc/status');
}
export function startKycSubmission(identityType: string) {
  return apiRequest<KycSubmission>('/kyc/submissions', {
    method: 'POST',
    body: JSON.stringify({ consent: true, identityType }),
  });
}
export function refreshKycSubmission(id: string) {
  return apiRequest<KycStatus>(`/kyc/submissions/${encodeURIComponent(id)}/refresh`, {
    method: 'POST',
  });
}
