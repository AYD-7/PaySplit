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
import { PrismaService } from '../prisma/prisma.service.js';
let UsersService = class UsersService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async provisionFromVerifiedIdentity(identity) {
        const user = await this.prisma.user.upsert({
            where: { authUserId: identity.id },
            create: { authUserId: identity.id, email: identity.email },
            update: { email: identity.email },
            select: { id: true, email: true, role: true, createdAt: true },
        });
        const firstName = typeof identity.metadata?.first_name === 'string' ? identity.metadata.first_name : null;
        const lastName = typeof identity.metadata?.last_name === 'string' ? identity.metadata.last_name : null;
        const profile = await this.prisma.userProfile.upsert({
            where: { userId: user.id },
            create: { userId: user.id, firstName, lastName },
            update: {},
            select: { firstName: true, lastName: true, phone: true },
        });
        return { ...user, firstName: profile.firstName };
    }
};
UsersService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [PrismaService])
], UsersService);
export { UsersService };
//# sourceMappingURL=users.service.js.map