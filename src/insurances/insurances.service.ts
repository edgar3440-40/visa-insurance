import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateInsuranceDto, UpdateInsuranceDto } from './dto/create-insurance.dto';

@Injectable()
export class InsurancesService {
  constructor(private prisma: PrismaService) {}

  async create(createInsuranceDto: CreateInsuranceDto) {
    return this.prisma.insurance.create({
      data: {
        ...createInsuranceDto,
        issuedDate: new Date(createInsuranceDto.issuedDate),
        expiryDate: new Date(createInsuranceDto.expiryDate),
      },
      include: { person: true },
    });
  }

  async findAll() {
    return this.prisma.insurance.findMany({
      include: { person: true },
    });
  }

  async findById(id: string) {
    return this.prisma.insurance.findUnique({
      where: { id },
      include: { person: true },
    });
  }

  async findByPersonId(personId: string) {
    return this.prisma.insurance.findMany({
      where: { personId },
      include: { person: true },
    });
  }

  async update(id: string, updateInsuranceDto: UpdateInsuranceDto) {
    const data: any = { ...updateInsuranceDto };
    if (updateInsuranceDto.issuedDate) {
      data.issuedDate = new Date(updateInsuranceDto.issuedDate);
    }
    if (updateInsuranceDto.expiryDate) {
      data.expiryDate = new Date(updateInsuranceDto.expiryDate);
    }

    return this.prisma.insurance.update({
      where: { id },
      data,
      include: { person: true },
    });
  }

  async delete(id: string) {
    return this.prisma.insurance.delete({
      where: { id },
    });
  }
}
