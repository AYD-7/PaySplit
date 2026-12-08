import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuthGuard, type AuthenticatedUser } from '../auth/auth.guard.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { KycService } from './kyc.service.js';

@ApiTags('KYC') @ApiBearerAuth() @UseGuards(AuthGuard) @Controller('kyc')
export class KycController {
  constructor(private readonly service:KycService){}
  @Get('status') status(@CurrentUser() user:AuthenticatedUser){return this.service.status(user.id);}
}
