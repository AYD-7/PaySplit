import { PrismaService } from '../prisma/prisma.service.js';
import type { CreateBeneficiaryInput } from './beneficiary.schemas.js';
export declare class BeneficiariesService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    create(userId: string, input: CreateBeneficiaryInput): Promise<{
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
    list(userId: string): import("../../generated/prisma/internal/prismaNamespace.js").PrismaPromise<{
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
    archive(userId: string, id: string): Promise<{
        id: string;
        archived: boolean;
    }>;
}
