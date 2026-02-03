import { Module } from '@nestjs/common';
import { DocumentExpiryService } from './document-expiry.service';
import { DocumentExpiryController } from './document-expiry.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [DocumentExpiryController],
  providers: [DocumentExpiryService],
  exports: [DocumentExpiryService],
})
export class DocumentExpiryModule {}
