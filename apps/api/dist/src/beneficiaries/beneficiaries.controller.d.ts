import { type AuthenticatedUser } from '../auth/auth.guard.js';
import { BeneficiariesService } from './beneficiaries.service.js';
export declare class BeneficiariesController {
    private readonly service;
    constructor(service: BeneficiariesService);
    list(user: AuthenticatedUser): import("../../generated/prisma/internal/prismaNamespace.js").PrismaPromise<{
        id: string;
        createdAt: Date;
        name: string;
        category: string;
        currency: string;
        bankCode: string | null;
        bankName: string | null;
        accountName: string | null;
        accountNumberLast4: string | null;
        narration: string | null;
    }[]>;
    create(user: AuthenticatedUser, body: any): Promise<{
        id: string;
        createdAt: Date;
        name: string;
        category: string;
        currency: string;
        isArchived: boolean;
        bankCode: string | null;
        bankName: string | null;
        accountName: string | null;
        accountNumberLast4: string | null;
        narration: string | null;
    }>;
    archive(user: AuthenticatedUser, id: string): Promise<{
        id: string;
        archived: boolean;
    }>;
}
