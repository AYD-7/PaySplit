import { PrismaService } from '../prisma/prisma.service.js';
import type { z } from 'zod';
import { createSplitRuleSchema } from './split-rule.schemas.js';
type Input = z.infer<typeof createSplitRuleSchema>;
export declare class SplitRulesService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    list(userId: string): Promise<{
        fixedMinor: string | null;
        wallet: {
            id: string;
            name: string;
        } | null;
        beneficiary: {
            id: string;
            name: string;
        } | null;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        name: string;
        method: import("../../generated/prisma/enums.js").SplitMethod;
        percentageBps: number | null;
        priority: number;
        isActive: boolean;
        walletId: string | null;
        beneficiaryId: string | null;
    }[]>;
    create(userId: string, input: Input): Promise<{
        fixedMinor: string | null;
        wallet: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            userId: string;
            name: string;
            description: string | null;
            category: string;
            targetMinor: bigint | null;
            currency: string;
            isArchived: boolean;
            ledgerAccountId: string | null;
        } | null;
        beneficiary: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            userId: string;
            name: string;
            category: string;
            currency: string;
            isArchived: boolean;
            ledgerAccountId: string | null;
            bankCode: string | null;
            bankName: string | null;
            accountName: string | null;
            accountNumberCiphertext: string | null;
            accountNumberLast4: string | null;
            providerRecipientCode: string | null;
            narration: string | null;
        } | null;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        name: string;
        method: import("../../generated/prisma/enums.js").SplitMethod;
        percentageBps: number | null;
        priority: number;
        isActive: boolean;
        walletId: string | null;
        beneficiaryId: string | null;
    }>;
    pause(userId: string, id: string): Promise<{
        id: string;
        isActive: boolean;
    }>;
}
export {};
