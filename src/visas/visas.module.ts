import { Module } from '@nestjs/common';
import { VisasService } from './visas.service';
import { VisasController } from './visas.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [VisasController],
  providers: [VisasService],
  exports: [VisasService],
})
export class VisasModule {}
