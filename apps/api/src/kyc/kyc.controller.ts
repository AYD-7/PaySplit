import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { z } from 'zod';
import { AuthGuard, type AuthenticatedUser } from '../auth/auth.guard.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { ZodValidationPipe } from '../common/zod-validation.pipe.js';
import { KycService } from './kyc.service.js';

const submissionSchema = z.object({
  consent: z.literal(true),
  identityType: z.enum(['NIN', 'BVN', 'PASSPORT', 'DRIVERS_LICENSE']),
});

@ApiTags('KYC')
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller('kyc')
export class KycController {
  constructor(private readonly service: KycService) {}
  @Get('status') status(@CurrentUser() user: AuthenticatedUser) {
    return this.service.status(user.id);
  }
  @Post('submissions') submit(
    @CurrentUser() user: AuthenticatedUser,
    @Body(new ZodValidationPipe(submissionSchema))
    body: z.infer<typeof submissionSchema>,
  ) {
    return this.service.submit(user.id, body.identityType);
  }
  @Post('submissions/:id/refresh') refresh(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ) {
    return this.service.refresh(user.id, id);
  }
}
