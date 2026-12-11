import { Global, Module } from '@nestjs/common';
import { MailService } from './mail.service.js';

// @Global: MailService kan injiceres overalt (fx i AuthService) uden at importere modulet igen
@Global()
@Module({
  providers: [MailService],
  exports: [MailService],
})
export class MailModule {}
