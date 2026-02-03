import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePersonDto, UpdatePersonDto } from './dto/create-person.dto';

@Injectable()
export class PeopleService {
  constructor(private prisma: PrismaService) {}

  async create(createPersonDto: CreatePersonDto) {
    return this.prisma.person.create({
      data: createPersonDto,
    });
  }

  async findAll() {
    return this.prisma.person.findMany({
      include: {
        visas: true,
        insurances: true,
      },
    });
  }

  async findById(id: string) {
    return this.prisma.person.findUnique({
      where: { id },
      include: {
        visas: true,
        insurances: true,
      },
    });
  }

  async update(id: string, updatePersonDto: UpdatePersonDto) {
    return this.prisma.person.update({
      where: { id },
      data: updatePersonDto,
      include: {
        visas: true,
        insurances: true,
      },
    });
  }

  async delete(id: string) {
    return this.prisma.person.delete({
      where: { id },
    });
  }
}
