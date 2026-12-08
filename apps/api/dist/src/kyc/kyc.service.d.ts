import { KycStatus } from '../../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';
export declare class KycService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    status(userId: string): Promise<{
        id: string;
        updatedAt: Date;
        status: KycStatus;
        provider: string;
        startedAt: Date | null;
        completedAt: Date | null;
    } | {
        id: null;
        provider: null;
        status: "NOT_STARTED";
        startedAt: null;
        completedAt: null;
        updatedAt: null;
    }>;
}
