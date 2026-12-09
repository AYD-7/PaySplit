import { NotFoundException, UnauthorizedException } from '@nestjs/common';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { KycStatus } from '../../generated/prisma/enums.js';
import { KycService } from './kyc.service.js';
import type { KycProvider } from './kyc-provider.js';

describe('KycService', () => {
  afterEach(() => vi.restoreAllMocks());

  it('starts a consented submission with opaque reference and no identity number fields', async () => {
    const create = vi.fn().mockResolvedValue({
      id: 'kyc-1',
      status: KycStatus.IN_PROGRESS,
      identityType: 'NIN',
      provider: 'DOJAH',
      providerReference: 'opaque-reference-123',
    });
    const tx = {
      $queryRaw: vi.fn(),
      kYCVerification: { findFirst: vi.fn().mockResolvedValue(null), create },
    };
    const prisma = {
      $transaction: vi.fn((fn: (client: typeof tx) => unknown) => fn(tx)),
    };
    const provider = {
      name: 'DOJAH',
      widgetConfig: () => ({
        appId: 'app',
        publicKey: 'public',
        widgetId: 'widget',
      }),
    } as KycProvider;
    const service = new KycService(prisma as never, provider);
    const result = await service.submit('user-1', 'NIN');
    expect(result).toMatchObject({
      id: 'kyc-1',
      providerReference: 'opaque-reference-123',
      widget: { publicKey: 'public' },
    });
    expect(create.mock.calls[0][0].data).toMatchObject({
      userId: 'user-1',
      identityType: 'NIN',
      status: KycStatus.IN_PROGRESS,
    });
    expect(create.mock.calls[0][0].data).not.toHaveProperty('identityNumber');
    expect(create.mock.calls[0][0].data.consentedAt).toBeInstanceOf(Date);
  });

  it('does not expose another user’s KYC record during refresh', async () => {
    const findFirst = vi.fn().mockResolvedValue(null);
    const verify = vi.fn();
    const provider = {
      name: 'DOJAH',
      widgetConfig: () => null,
      verify,
    } as unknown as KycProvider;
    const service = new KycService(
      { kYCVerification: { findFirst } } as never,
      provider,
    );
    await expect(
      service.refresh('user-a', 'verification-user-b'),
    ).rejects.toBeInstanceOf(NotFoundException);
    expect(findFirst).toHaveBeenCalledWith({
      where: { id: 'verification-user-b', userId: 'user-a', provider: 'DOJAH' },
    });
    expect(verify).not.toHaveBeenCalled();
  });

  it('rejects invalid provider webhook signatures before opening a database transaction', async () => {
    const prisma = { $transaction: vi.fn() };
    const provider = {
      name: 'DOJAH',
      widgetConfig: () => null,
      verifyWebhook: () => {
        throw new UnauthorizedException();
      },
    } as unknown as KycProvider;
    const service = new KycService(prisma as never, provider);
    await expect(
      service.handleWebhook(Buffer.from('{}'), 'bad'),
    ).rejects.toBeInstanceOf(UnauthorizedException);
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it('stores only a redacted signed event and applies the provider result', async () => {
    const verification = {
      id: 'kyc-1',
      status: KycStatus.IN_PROGRESS,
      provider: 'DOJAH',
      providerReference: 'opaque-reference-123',
    };
    const webhookCreate = vi.fn();
    const webhookUpdate = vi.fn();
    const kycUpdate = vi.fn();
    const tx = {
      webhookEvent: { create: webhookCreate, update: webhookUpdate },
      kYCVerification: {
        findFirst: vi.fn().mockResolvedValue(verification),
        findUnique: vi.fn().mockResolvedValue(verification),
        update: kycUpdate.mockResolvedValue({
          ...verification,
          status: KycStatus.APPROVED,
        }),
      },
    };
    const prisma = {
      $transaction: vi.fn((fn: (client: typeof tx) => unknown) => fn(tx)),
    };
    const provider = {
      name: 'DOJAH',
      widgetConfig: () => null,
      verifyWebhook: () => ({
        referenceId: 'opaque-reference-123',
        outcome: { status: KycStatus.APPROVED, identityType: 'NIN' },
      }),
    } as unknown as KycProvider;
    const service = new KycService(prisma as never, provider);
    expect(
      await service.handleWebhook(
        Buffer.from('{"private":"raw identity payload"}'),
        'signed',
      ),
    ).toEqual({ accepted: true, duplicate: false });
    expect(webhookCreate.mock.calls[0][0].data.payload).not.toHaveProperty(
      'private',
    );
    expect(kycUpdate.mock.calls[0][0].data).toMatchObject({
      status: KycStatus.APPROVED,
      identityType: 'NIN',
    });
    expect(webhookUpdate).toHaveBeenCalledOnce();
  });
});
