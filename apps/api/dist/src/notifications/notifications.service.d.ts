import { NotificationStatus } from '../../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';
export declare class NotificationsService {
    private readonly prisma;
    private readonly logger;
    constructor(prisma: PrismaService);
    record(userId: string, type: string, title: string, body: string): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        type: string;
        title: string;
        status: NotificationStatus;
        body: string;
        sentAt: Date | null;
    } | null>;
    list(userId: string): import("../../generated/prisma/internal/prismaNamespace.js").PrismaPromise<{
        id: string;
        createdAt: Date;
        type: string;
        title: string;
        status: NotificationStatus;
        body: string;
        sentAt: Date | null;
    }[]>;
}
