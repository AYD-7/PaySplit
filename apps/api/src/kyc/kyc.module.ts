import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { UsersModule } from '../users/users.module.js';
import { AuthGuard } from '../auth/auth.guard.js';
import { KycController } from './kyc.controller.js';
import { KycService } from './kyc.service.js';

@Module({imports:[AuthModule,UsersModule],controllers:[KycController],providers:[KycService,AuthGuard]})
export class KycModule {}
