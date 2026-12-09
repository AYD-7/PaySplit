import { Injectable, NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import type { Prisma } from '../../generated/prisma/client.js';
import { CollectionAccountStatus, LedgerAccountType } from '../../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { decryptPayoutAccount, encryptPayoutAccount } from '../beneficiaries/payout-crypto.js';
import {
  PaystackClient,
  PaystackHttpError,
  type PaystackDedicatedAccount,
} from './paystack.client.js';

@Injectable()
export class CollectionAccountsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly paystack: PaystackClient,
  ) {}

  async get(userId: string) {
    const item = await this.prisma.collectionAccount.findUnique({
      where: { userId },
      select: {
        id: true,
        status: true,
        accountName: true,
        accountNumberCiphertext: true,
        accountNumberLast4: true,
        bankName: true,
        currency: true,
        provider: true,
      },
    });
    if (!item) return null;
    return {
      id: item.id,
      status: item.status,
      accountName: item.accountName,
      accountNumber:
        item.status === CollectionAccountStatus.ACTIVE && item.accountNumberCiphertext
          ? decryptPayoutAccount(item.accountNumberCiphertext)
          : null,
      accountNumberMasked: item.accountNumberLast4 ? `•••• ${item.accountNumberLast4}` : null,
      bankName: item.bankName,
      currency: item.currency,
      provider: item.provider,
    };
  }

  async provision(userId: string, input: { firstName: string; lastName: string; phone: string }) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, profile: true, collectionAccount: true },
    });
    if (!user) throw new NotFoundException('User not found');
    if (user.collectionAccount?.status === CollectionAccountStatus.ACTIVE) return this.get(userId);
    await this.prisma.userProfile.upsert({
      where: { userId },
      create: {
        userId,
        firstName: input.firstName,
        lastName: input.lastName,
        phone: input.phone,
      },
      update: {
        firstName: input.firstName,
        lastName: input.lastName,
        phone: input.phone,
      },
    });
    const reservation = await this.prisma.$transaction(async (tx) => {
      // Serialize provisioning requests per user before the external Paystack calls begin.
      await tx.$queryRaw<
        Array<{ id: string }>
      >`SELECT "id" FROM "User" WHERE "id" = ${userId} FOR UPDATE`;
      const existing = await tx.collectionAccount.findUnique({ where: { userId } });
      if (
        existing &&
        (existing.status === CollectionAccountStatus.ACTIVE ||
          existing.status === CollectionAccountStatus.PENDING)
      ) {
        return { account: existing, shouldProvision: false };
      }

      const account = existing
        ? await tx.collectionAccount.update({
            where: { id: existing.id },
            data: {
              provider: 'PAYSTACK',
              currency: 'NGN',
              status: CollectionAccountStatus.PENDING,
              isActive: false,
              accountNumberCiphertext: null,
              accountNumberLast4: null,
            },
          })
        : await tx.collectionAccount.create({
            data: {
              userId,
              provider: 'PAYSTACK',
              currency: 'NGN',
              status: CollectionAccountStatus.PENDING,
            },
          });

      let reservedAccount = account;
      if (!reservedAccount.ledgerAccountId) {
        const ledger = await tx.ledgerAccount.create({
          data: {
            userId,
            name: 'Salary collection account',
            type: LedgerAccountType.COLLECTION,
            currency: 'NGN',
          },
        });
        reservedAccount = await tx.collectionAccount.update({
          where: { id: reservedAccount.id },
          data: { ledgerAccountId: ledger.id },
        });
      }
      return { account: reservedAccount, shouldProvision: true };
    });
    let account = reservation.account;
    if (!reservation.shouldProvision) {
      // A pending provider result is reconciled with a read; it is never created a second time.
      if (account.providerCustomerCode) {
        const customer = await this.paystack.fetchCustomer(account.providerCustomerCode);
        const dva = customer.dedicated_account;
        if (dva?.assigned && dva.active && dva.account_number) await this.activate(account.id, dva);
      }
      return this.get(userId);
    }
    let customerCode = account.providerCustomerCode;
    try {
      if (!customerCode) {
        let customer: Awaited<ReturnType<PaystackClient['fetchCustomerByEmail']>> | null = null;
        try {
          customer = await this.paystack.fetchCustomerByEmail(user.email);
        } catch (error) {
          if (!(error instanceof PaystackHttpError && error.statusCode === 404)) throw error;
        }
        customer ??= await this.paystack.createCustomer({
          email: user.email,
          firstName: input.firstName,
          lastName: input.lastName,
          phone: input.phone,
        });
        customerCode = customer.customer_code;
        account = await this.prisma.collectionAccount.update({
          where: { id: account.id },
          data: {
            providerCustomerCode: customerCode,
            status: CollectionAccountStatus.PENDING,
          },
        });
      }
      const customer = await this.paystack.fetchCustomer(customerCode);
      const result =
        customer.dedicated_account?.assigned &&
        customer.dedicated_account.active &&
        customer.dedicated_account.account_number
          ? customer.dedicated_account
          : await this.paystack.createDedicatedAccount(customerCode);
      if (result.assigned && result.active && result.account_number)
        await this.activate(account.id, result);
      return this.get(userId);
    } catch (error) {
      if (error instanceof ServiceUnavailableException) throw error;
      await this.prisma.collectionAccount
        .update({
          where: { id: account.id },
          data: { status: CollectionAccountStatus.FAILED },
        })
        .catch(() => undefined);
      throw error;
    }
  }

  async applyAssignmentEvent(customerCode: string, success: boolean) {
    const account = await this.prisma.collectionAccount.findFirst({
      where: { provider: 'PAYSTACK', providerCustomerCode: customerCode },
    });
    if (!account) return false;
    if (!success) {
      await this.prisma.collectionAccount.update({
        where: { id: account.id },
        data: { status: CollectionAccountStatus.FAILED },
      });
      return true;
    }
    const customer = await this.paystack.fetchCustomer(customerCode);
    const dva = customer.dedicated_account;
    if (!dva?.assigned || !dva.active || !dva.account_number) return false;
    await this.activate(account.id, dva);
    return true;
  }

  async assignmentData(customerCode: string) {
    const account = await this.prisma.collectionAccount.findFirst({
      where: { provider: 'PAYSTACK', providerCustomerCode: customerCode },
      select: { id: true },
    });
    if (!account) return null;
    const customer = await this.paystack.fetchCustomer(customerCode);
    const dva = customer.dedicated_account;
    if (!dva?.assigned || !dva.active || !dva.account_number)
      return { accountId: account.id, dva: null };
    return { accountId: account.id, dva };
  }

  applyAssignmentInTransaction(
    tx: Prisma.TransactionClient,
    accountId: string,
    dva: PaystackDedicatedAccount | null,
    success: boolean,
  ) {
    if (!success)
      return tx.collectionAccount.update({
        where: { id: accountId },
        data: { status: CollectionAccountStatus.FAILED },
      });
    if (!dva)
      return tx.collectionAccount.update({
        where: { id: accountId },
        data: { status: CollectionAccountStatus.PENDING },
      });
    if (dva.currency !== 'NGN' || !/^\d{10}$/.test(dva.account_number))
      throw new ServiceUnavailableException('Paystack returned an unsupported test account');
    return tx.collectionAccount.update({
      where: { id: accountId },
      data: {
        status: CollectionAccountStatus.ACTIVE,
        isActive: true,
        providerAccountId: String(dva.id),
        accountName: dva.account_name,
        accountNumberCiphertext: encryptPayoutAccount(dva.account_number),
        accountNumberLast4: dva.account_number.slice(-4),
        bankName: dva.bank?.name ?? 'Test Bank',
        currency: dva.currency,
      },
    });
  }

  private async activate(id: string, dva: PaystackDedicatedAccount) {
    if (dva.currency !== 'NGN' || !/^\d{10}$/.test(dva.account_number))
      throw new ServiceUnavailableException('Paystack returned an unsupported test account');
    await this.prisma.collectionAccount.update({
      where: { id },
      data: {
        status: CollectionAccountStatus.ACTIVE,
        isActive: true,
        providerAccountId: String(dva.id),
        accountName: dva.account_name,
        accountNumberCiphertext: encryptPayoutAccount(dva.account_number),
        accountNumberLast4: dva.account_number.slice(-4),
        bankName: dva.bank?.name ?? 'Test Bank',
        currency: dva.currency,
      },
    });
  }
}
