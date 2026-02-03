import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateVisaDto, UpdateVisaDto } from './dto/create-visa.dto';

@Injectable()
export class VisasService {
  constructor(private prisma: PrismaService) {}

  async create(createVisaDto: CreateVisaDto) {
    return this.prisma.visa.create({
      data: {
        ...createVisaDto,
        issuedDate: new Date(createVisaDto.issuedDate),
        expiryDate: new Date(createVisaDto.expiryDate),
      },
      include: { person: true },
    });
  }

  async findAll() {
    return this.prisma.visa.findMany({
      include: { person: true },
    });
  }

  async findById(id: string) {
    return this.prisma.visa.findUnique({
      where: { id },
      include: { person: true },
    });
  }

  async findByPersonId(personId: string) {
    return this.prisma.visa.findMany({
      where: { personId },
      include: { person: true },
    });
  }

  async update(id: string, updateVisaDto: UpdateVisaDto) {
    const data: any = { ...updateVisaDto };
    if (updateVisaDto.issuedDate) {
      data.issuedDate = new Date(updateVisaDto.issuedDate);
    }
    if (updateVisaDto.expiryDate) {
      data.expiryDate = new Date(updateVisaDto.expiryDate);
    }

    return this.prisma.visa.update({
      where: { id },
      data,
      include: { person: true },
    });
  }

  async delete(id: string) {
    return this.prisma.visa.delete({
      where: { id },
    });
  }
}
