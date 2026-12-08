import { PrismaService } from '../prisma/prisma.service.js';
import type { CreateWalletInput, UpdateWalletInput } from './wallet.schemas.js';
export declare class WalletsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    create(userId: string, input: CreateWalletInput): Promise<{
        id: string;
        name: string;
        category: string;
        description: string | null;
        targetMinor: string | null;
        balanceMinor: string;
        currency: string;
        createdAt: Date;
    }>;
    list(userId: string): Promise<{
        id: string;
        name: string;
        category: string;
        description: string | null;
        targetMinor: string | null;
        balanceMinor: string;
        currency: string;
        createdAt: Date;
    }[]>;
    get(userId: string, id: string): Promise<{
        id: string;
        name: string;
        category: string;
        description: string | null;
        targetMinor: string | null;
        balanceMinor: string;
        currency: string;
        createdAt: Date;
    }>;
    update(userId: string, id: string, input: UpdateWalletInput): Promise<{
        id: string;
        name: string;
        category: string;
        description: string | null;
        targetMinor: string | null;
        balanceMinor: string;
        currency: string;
        createdAt: Date;
    }>;
    archive(userId: string, id: string): Promise<{
        id: string;
        archived: boolean;
    }>;
    private present;
}
