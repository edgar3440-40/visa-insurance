import {
  Controller,
  Get,
  Post,
  Query,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  Res,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { AuthGuard } from '@nestjs/passport';
import { ExcelService } from './excel.service';
import { Response } from 'express';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';
import { UserRole } from '@prisma/client';
import { Express } from 'express';

@Controller('excel')
@UseGuards(AuthGuard('jwt'))
export class ExcelController {
  constructor(private excelService: ExcelService) {}

  @Get('export-visas')
  async exportVisas(@Query('expiringOnly') expiringOnly: string, @Res() res: Response) {
    const buffer = await this.excelService.exportVisas(
      expiringOnly === 'true',
    );
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="visas.xlsx"',
    );
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    );
    res.send(buffer);
  }

  @Get('export-insurances')
  async exportInsurances(@Query('expiringOnly') expiringOnly: string, @Res() res: Response) {
    const buffer = await this.excelService.exportInsurances(
      expiringOnly === 'true',
    );
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="insurances.xlsx"',
    );
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    );
    res.send(buffer);
  }

  @Post('import')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @UseInterceptors(FileInterceptor('file'))
  async importData(@UploadedFile() file: Express.Multer.File) {
    return this.excelService.importFromExcel(file);
  }
}
