import { Controller, Get, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { DocumentExpiryService } from './document-expiry.service';

@Controller('document-expiry')
@UseGuards(AuthGuard('jwt'))
export class DocumentExpiryController {
  constructor(private documentExpiryService: DocumentExpiryService) {}

  @Get('expiring-visas')
  getExpiringVisas() {
    return this.documentExpiryService.getExpiringVisas();
  }

  @Get('expiring-insurances')
  getExpiringInsurances() {
    return this.documentExpiryService.getExpiringInsurances();
  }

  @Get('expired')
  getExpiredDocuments() {
    return this.documentExpiryService.getExpiredDocuments();
  }
}
