import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}
  async provisionFromVerifiedIdentity(identity: {
    id: string;
    email: string;
    metadata?: Record<string, unknown>;
  }) {
    const user = await this.prisma.user.upsert({
      where: { authUserId: identity.id },
      create: { authUserId: identity.id, email: identity.email },
      update: { email: identity.email },
      select: { id: true, email: true, role: true, createdAt: true },
    });
    const firstName =
      typeof identity.metadata?.first_name === 'string' ? identity.metadata.first_name : null;
    const lastName =
      typeof identity.metadata?.last_name === 'string' ? identity.metadata.last_name : null;
    const profile = await this.prisma.userProfile.upsert({
      where: { userId: user.id },
      create: { userId: user.id, firstName, lastName },
      update: {},
      select: { firstName: true, lastName: true, phone: true },
    });
    return { ...user, firstName: profile.firstName };
  }
}
