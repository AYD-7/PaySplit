import { type AuthenticatedUser } from '../auth/auth.guard.js';
import { KycService } from './kyc.service.js';
export declare class KycController {
    private readonly service;
    constructor(service: KycService);
    status(user: AuthenticatedUser): Promise<{
        id: string;
        updatedAt: Date;
        status: import("../../generated/prisma/enums.js").KycStatus;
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
