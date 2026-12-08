import { type AuthenticatedUser } from '../auth/auth.guard.js';
import { SplitRulesService } from './split-rules.service.js';
export declare class SplitRulesController {
    private readonly rules;
    constructor(rules: SplitRulesService);
    list(user: AuthenticatedUser): Promise<{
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
    create(user: AuthenticatedUser, body: any): Promise<{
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
    pause(user: AuthenticatedUser, id: string): Promise<{
        id: string;
        isActive: boolean;
    }>;
}
