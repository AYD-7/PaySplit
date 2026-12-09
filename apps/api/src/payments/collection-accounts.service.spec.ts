import { CollectionAccountsService } from './collection-accounts.service.js';

describe('CollectionAccountsService', () => {
  it('does not initiate a second provider account request while assignment is pending', async () => {
    const pendingAccount = {
      id: 'collection-1',
      userId: 'user-1',
      provider: 'PAYSTACK',
      providerCustomerCode: 'CUS_test',
      status: 'PENDING',
      accountName: null,
      accountNumberCiphertext: null,
      accountNumberLast4: null,
      bankName: null,
      currency: 'NGN',
      isActive: false,
      ledgerAccountId: 'ledger-1',
    };
    const prisma = {
      user: {
        findUnique: vi.fn().mockResolvedValue({
          id: 'user-1',
          email: 'user@example.com',
          profile: null,
          collectionAccount: pendingAccount,
        }),
      },
      userProfile: { upsert: vi.fn().mockResolvedValue({}) },
      collectionAccount: { findUnique: vi.fn().mockResolvedValue(pendingAccount) },
      $transaction: vi.fn(async (work: (tx: unknown) => Promise<unknown>) =>
        work({
          $queryRaw: vi.fn(),
          collectionAccount: { findUnique: vi.fn().mockResolvedValue(pendingAccount) },
        }),
      ),
    };
    const paystack = {
      fetchCustomer: vi.fn().mockResolvedValue({
        dedicated_account: { assigned: false, active: false },
      }),
      createCustomer: vi.fn(),
      createDedicatedAccount: vi.fn(),
    };
    const service = new CollectionAccountsService(prisma as never, paystack as never);

    const result = await service.provision('user-1', {
      firstName: 'Paul',
      lastName: 'Example',
      phone: '+2348034567890',
    });

    expect(result?.status).toBe('PENDING');
    expect(paystack.fetchCustomer).toHaveBeenCalledWith('CUS_test');
    expect(paystack.createCustomer).not.toHaveBeenCalled();
    expect(paystack.createDedicatedAccount).not.toHaveBeenCalled();
  });
});
