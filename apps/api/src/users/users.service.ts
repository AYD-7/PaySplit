import { Injectable, NotFoundException } from '@nestjs/common';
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
    return { ...user, ...profile };
  }

  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        email: true,
        profile: {
          select: {
            firstName: true,
            lastName: true,
            phone: true,
            country: true,
          },
        },
      },
    });
    if (!user) throw new NotFoundException('User not found');
    return {
      email: user.email,
      firstName: user.profile?.firstName ?? null,
      lastName: user.profile?.lastName ?? null,
      phone: user.profile?.phone ?? null,
      country: user.profile?.country ?? 'NG',
    };
  }

  async updateProfile(
    userId: string,
    input: { firstName: string; lastName: string; phone: string },
  ) {
    return this.prisma.userProfile.upsert({
      where: { userId },
      create: { userId, ...input },
      update: input,
      select: {
        firstName: true,
        lastName: true,
        phone: true,
        country: true,
      },
    });
  }

  async getNotificationPreferences(userId: string) {
    const profile = await this.prisma.userProfile.findUnique({
      where: { userId },
      select: { salaryNotifications: true, transferNotifications: true },
    });
    return profile ?? { salaryNotifications: true, transferNotifications: true };
  }

  async updateNotificationPreferences(
    userId: string,
    input: { salaryNotifications: boolean; transferNotifications: boolean },
  ) {
    return this.prisma.userProfile.upsert({
      where: { userId },
      create: { userId, ...input },
      update: input,
      select: { salaryNotifications: true, transferNotifications: true },
    });
  }
}
