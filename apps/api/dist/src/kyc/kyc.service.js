var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Injectable } from '@nestjs/common';
import { KycStatus } from '../../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';
let KycService = class KycService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async status(userId) {
        const latest = await this.prisma.kYCVerification.findFirst({ where: { userId }, orderBy: { updatedAt: 'desc' }, select: { id: true, provider: true, status: true, startedAt: true, completedAt: true, updatedAt: true } });
        return latest ?? { id: null, provider: null, status: KycStatus.NOT_STARTED, startedAt: null, completedAt: null, updatedAt: null };
    }
};
KycService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [PrismaService])
], KycService);
export { KycService };
//# sourceMappingURL=kyc.service.js.map