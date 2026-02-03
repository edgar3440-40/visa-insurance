import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Put,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { VisasService } from './visas.service';
import { CreateVisaDto, UpdateVisaDto } from './dto/create-visa.dto';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';
import { UserRole } from '@prisma/client';

@Controller('visas')
@UseGuards(AuthGuard('jwt'))
export class VisasController {
  constructor(private visasService: VisasService) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.STAFF)
  create(@Body() createVisaDto: CreateVisaDto) {
    return this.visasService.create(createVisaDto);
  }

  @Get()
  findAll() {
    return this.visasService.findAll();
  }

  @Get(':id')
  findById(@Param('id') id: string) {
    return this.visasService.findById(id);
  }

  @Get('person/:personId')
  findByPersonId(@Param('personId') personId: string) {
    return this.visasService.findByPersonId(personId);
  }

  @Put(':id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.STAFF)
  update(@Param('id') id: string, @Body() updateVisaDto: UpdateVisaDto) {
    return this.visasService.update(id, updateVisaDto);
  }

  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  delete(@Param('id') id: string) {
    return this.visasService.delete(id);
  }
}
