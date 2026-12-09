import { PrismaService } from '../prisma/prisma.service.js';
export declare class UsersService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    provisionFromVerifiedIdentity(identity: {
        id: string;
        email: string;
        metadata?: Record<string, unknown>;
    }): Promise<{
        firstName: string | null;
        id: string;
        email: string;
        role: import("../../generated/prisma/enums.js").UserRole;
        createdAt: Date;
    }>;
}
