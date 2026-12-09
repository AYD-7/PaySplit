var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Injectable, NotFoundException } from '@nestjs/common';
import { PaymentKind, SplitDestinationType, } from '../../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';
let TransactionsService = class TransactionsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async list(userId, filters) {
        const take = filters.page * filters.limit + 1;
        const [receipts, allocations, transfers] = await Promise.all([
            this.prisma.salaryReceipt.findMany({
                where: { userId, payment: { kind: PaymentKind.SALARY_PAY_IN } },
                include: { payment: true, splitExecution: true },
                orderBy: { confirmedAt: 'desc' },
                take,
            }),
            this.prisma.splitAllocation.findMany({
                where: {
                    destinationType: SplitDestinationType.WALLET,
                    execution: { userId },
                },
                include: {
                    execution: {
                        include: { salaryReceipt: { include: { payment: true } } },
                    },
                    ledgerTransaction: true,
                },
                orderBy: { createdAt: 'desc' },
                take,
            }),
            this.prisma.transfer.findMany({
                where: { splitExecution: { userId } },
                include: {
                    payment: true,
                    beneficiary: true,
                    splitExecution: {
                        include: { salaryReceipt: { include: { payment: true } } },
                    },
                    ledgerTransaction: true,
                    settlementLedgerTransaction: true,
                },
                orderBy: { createdAt: 'desc' },
                take,
            }),
        ]);
        const rows = [
            ...receipts.map((receipt) => ({
                id: receipt.id,
                type: 'SALARY_RECEIPT',
                status: receipt.payment.status,
                reference: this.reference(receipt.payment.metadata) ??
                    receipt.payment.providerPaymentId ??
                    receipt.payment.id,
                amountMinor: receipt.amountMinor.toString(),
                currency: receipt.currency,
                createdAt: receipt.confirmedAt,
                details: {
                    paymentId: receipt.paymentId,
                    executionId: receipt.splitExecution?.id ?? null,
                    executionStatus: receipt.splitExecution?.status ?? null,
                },
            })),
            ...allocations.map((allocation) => ({
                id: allocation.id,
                type: 'WALLET_ALLOCATION',
                status: allocation.status,
                reference: allocation.ledgerTransaction?.reference ?? allocation.id,
                amountMinor: allocation.allocatedMinor.toString(),
                currency: allocation.execution.currency,
                createdAt: allocation.createdAt,
                details: {
                    destinationId: allocation.destinationId,
                    destinationName: allocation.destinationName,
                    requestedMinor: allocation.requestedMinor.toString(),
                    reason: allocation.reason,
                    executionId: allocation.splitExecutionId,
                    salaryReceiptId: allocation.execution.salaryReceiptId,
                    salaryReference: this.reference(allocation.execution.salaryReceipt.payment.metadata),
                },
            })),
            ...transfers.map((transfer) => ({
                id: transfer.id,
                type: 'BENEFICIARY_TRANSFER',
                status: transfer.status,
                reference: transfer.providerReference ??
                    transfer.payment.providerPaymentId ??
                    transfer.payment.id,
                amountMinor: transfer.payment.amountMinor.toString(),
                currency: transfer.payment.currency,
                createdAt: transfer.createdAt,
                details: {
                    beneficiaryId: transfer.beneficiaryId,
                    beneficiaryName: transfer.beneficiary.name,
                    executionId: transfer.splitExecutionId,
                    salaryReceiptId: transfer.splitExecution?.salaryReceipt.id ?? null,
                    salaryReference: transfer.splitExecution
                        ? this.reference(transfer.splitExecution.salaryReceipt.payment.metadata)
                        : null,
                    transferCode: transfer.providerTransferId,
                    requiresReconciliation: transfer.requiresReconciliation,
                    ledgerTransactionId: transfer.ledgerTransactionId,
                    settlementLedgerTransactionId: transfer.settlementLedgerTransactionId,
                },
            })),
        ];
        const query = filters.search?.toLowerCase();
        const filtered = rows
            .filter((row) => (!filters.type || row.type === filters.type) &&
            (!filters.status ||
                String(row.status).toLowerCase() ===
                    filters.status.toLowerCase()) &&
            (!query ||
                row.id.toLowerCase().includes(query) ||
                row.reference.toLowerCase().includes(query) ||
                JSON.stringify(row.details).toLowerCase().includes(query)))
            .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() ||
            a.id.localeCompare(b.id));
        const start = (filters.page - 1) * filters.limit;
        return {
            items: filtered.slice(start, start + filters.limit),
            page: filters.page,
            limit: filters.limit,
            total: filtered.length,
            hasMore: filtered.length > start + filters.limit,
        };
    }
    async get(userId, id) {
        const receipt = await this.prisma.salaryReceipt.findFirst({
            where: { id, userId },
            include: {
                payment: true,
                splitExecution: {
                    include: {
                        allocations: {
                            include: { ledgerTransaction: true, transfer: true },
                        },
                    },
                },
                collectionAccount: true,
            },
        });
        if (receipt)
            return {
                id: receipt.id,
                type: 'SALARY_RECEIPT',
                status: receipt.payment.status,
                reference: this.reference(receipt.payment.metadata) ??
                    receipt.payment.providerPaymentId ??
                    receipt.payment.id,
                amountMinor: receipt.amountMinor.toString(),
                currency: receipt.currency,
                createdAt: receipt.confirmedAt,
                details: {
                    paymentId: receipt.paymentId,
                    executionId: receipt.splitExecution?.id ?? null,
                    executionStatus: receipt.splitExecution?.status ?? null,
                    provider: receipt.payment.provider,
                    providerPaymentId: receipt.payment.providerPaymentId,
                    collectionAccount: {
                        id: receipt.collectionAccount.id,
                        status: receipt.collectionAccount.status,
                    },
                    allocations: receipt.splitExecution?.allocations.map((a) => ({
                        id: a.id,
                        destinationType: a.destinationType,
                        destinationId: a.destinationId,
                        destinationName: a.destinationName,
                        status: a.status,
                        requestedMinor: a.requestedMinor.toString(),
                        allocatedMinor: a.allocatedMinor.toString(),
                        reason: a.reason,
                        ledgerReference: a.ledgerTransaction?.reference,
                        transferId: a.transfer?.id,
                        transferStatus: a.transfer?.status,
                        transferReference: a.transfer?.providerReference,
                    })) ?? [],
                },
            };
        const allocation = await this.prisma.splitAllocation.findFirst({
            where: {
                id,
                execution: { userId },
                destinationType: SplitDestinationType.WALLET,
            },
            include: {
                execution: {
                    include: { salaryReceipt: { include: { payment: true } } },
                },
                rule: true,
                ledgerTransaction: true,
            },
        });
        if (allocation)
            return {
                id: allocation.id,
                type: 'WALLET_ALLOCATION',
                status: allocation.status,
                reference: allocation.ledgerTransaction?.reference ?? allocation.id,
                amountMinor: allocation.allocatedMinor.toString(),
                currency: allocation.execution.currency,
                createdAt: allocation.createdAt,
                details: {
                    destinationId: allocation.destinationId,
                    destinationName: allocation.destinationName,
                    requestedMinor: allocation.requestedMinor.toString(),
                    reason: allocation.reason,
                    executionId: allocation.splitExecutionId,
                    salaryReceiptId: allocation.execution.salaryReceiptId,
                    salaryReference: this.reference(allocation.execution.salaryReceipt.payment.metadata),
                    method: allocation.method,
                    rule: allocation.rule?.name ?? null,
                    ledgerTransactionId: allocation.ledgerTransactionId,
                    ledgerReference: allocation.ledgerTransaction?.reference,
                    executionStatus: allocation.execution.status,
                },
            };
        const transfer = await this.prisma.transfer.findFirst({
            where: { id, splitExecution: { userId } },
            include: {
                payment: true,
                beneficiary: true,
                splitExecution: {
                    include: { salaryReceipt: { include: { payment: true } } },
                },
                ledgerTransaction: true,
                settlementLedgerTransaction: true,
            },
        });
        if (!transfer)
            throw new NotFoundException('Transaction not found');
        return {
            id: transfer.id,
            type: 'BENEFICIARY_TRANSFER',
            status: transfer.status,
            reference: transfer.providerReference ??
                transfer.payment.providerPaymentId ??
                transfer.payment.id,
            amountMinor: transfer.payment.amountMinor.toString(),
            currency: transfer.payment.currency,
            createdAt: transfer.createdAt,
            details: {
                beneficiaryId: transfer.beneficiaryId,
                beneficiaryName: transfer.beneficiary.name,
                executionId: transfer.splitExecutionId,
                salaryReceiptId: transfer.splitExecution?.salaryReceipt.id ?? null,
                salaryReference: transfer.splitExecution
                    ? this.reference(transfer.splitExecution.salaryReceipt.payment.metadata)
                    : null,
                transferCode: transfer.providerTransferId,
                requiresReconciliation: transfer.requiresReconciliation,
                ledgerTransactionId: transfer.ledgerTransactionId,
                settlementLedgerTransactionId: transfer.settlementLedgerTransactionId,
                paymentStatus: transfer.payment.status,
                beneficiary: {
                    id: transfer.beneficiary.id,
                    name: transfer.beneficiary.name,
                    accountNumberLast4: transfer.beneficiary.accountNumberLast4,
                    bankName: transfer.beneficiary.bankName,
                },
                executionStatus: transfer.splitExecution?.status,
            },
        };
    }
    reference(value) {
        if (value &&
            typeof value === 'object' &&
            !Array.isArray(value) &&
            'reference' in value &&
            typeof value.reference === 'string')
            return value.reference;
        return null;
    }
};
TransactionsService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [PrismaService])
], TransactionsService);
export { TransactionsService };
//# sourceMappingURL=transactions.service.js.map