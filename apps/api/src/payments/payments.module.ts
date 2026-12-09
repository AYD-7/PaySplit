import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { UsersModule } from '../users/users.module.js';
import { PaystackClient } from './paystack.client.js';
import { CollectionAccountsController } from './collection-accounts.controller.js';
import { CollectionAccountsService } from './collection-accounts.service.js';
import { PaystackWebhookController } from './paystack-webhook.controller.js';
import { PaystackWebhookService } from './paystack-webhook.service.js';
import { SplitExecutionService } from './split-execution.service.js';
import { LedgerModule } from '../ledger/ledger.module.js';
import { NotificationsModule } from '../notifications/notifications.module.js';

@Module({
  imports: [AuthModule, UsersModule, LedgerModule, NotificationsModule],
  controllers: [CollectionAccountsController, PaystackWebhookController],
  providers: [
    PaystackClient,
    CollectionAccountsService,
    PaystackWebhookService,
    SplitExecutionService,
  ],
  exports: [PaystackClient, SplitExecutionService],
})
export class PaymentsModule {}
