var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { z } from 'zod';
import { AuthGuard } from '../auth/auth.guard.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { ZodValidationPipe } from '../common/zod-validation.pipe.js';
import { KycService } from './kyc.service.js';
const submissionSchema = z.object({
    consent: z.literal(true),
    identityType: z.enum(['NIN', 'BVN', 'PASSPORT', 'DRIVERS_LICENSE']),
});
let KycController = class KycController {
    service;
    constructor(service) {
        this.service = service;
    }
    status(user) {
        return this.service.status(user.id);
    }
    submit(user, body) {
        return this.service.submit(user.id, body.identityType);
    }
    refresh(user, id) {
        return this.service.refresh(user.id, id);
    }
};
__decorate([
    Get('status'),
    __param(0, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], KycController.prototype, "status", null);
__decorate([
    Post('submissions'),
    __param(0, CurrentUser()),
    __param(1, Body(new ZodValidationPipe(submissionSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], KycController.prototype, "submit", null);
__decorate([
    Post('submissions/:id/refresh'),
    __param(0, CurrentUser()),
    __param(1, Param('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], KycController.prototype, "refresh", null);
KycController = __decorate([
    ApiTags('KYC'),
    ApiBearerAuth(),
    UseGuards(AuthGuard),
    Controller('kyc'),
    __metadata("design:paramtypes", [KycService])
], KycController);
export { KycController };
//# sourceMappingURL=kyc.controller.js.map