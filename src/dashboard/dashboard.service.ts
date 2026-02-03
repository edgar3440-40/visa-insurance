import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async getDashboard() {
    const now = new Date();
    const expiringThreshold = new Date(
      now.getTime() + 30 * 24 * 60 * 60 * 1000,
    );

    const [
      totalPeople,
      totalVisas,
      totalInsurances,
      expiringVisas,
      expiringInsurances,
      expiredVisas,
      expiredInsurances,
      validVisas,
      validInsurances,
    ] = await Promise.all([
      this.prisma.person.count(),
      this.prisma.visa.count(),
      this.prisma.insurance.count(),
      this.prisma.visa.count({
        where: {
          AND: [
            { expiryDate: { gt: now } },
            { expiryDate: { lte: expiringThreshold } },
          ],
        },
      }),
      this.prisma.insurance.count({
        where: {
          AND: [
            { expiryDate: { gt: now } },
            { expiryDate: { lte: expiringThreshold } },
          ],
        },
      }),
      this.prisma.visa.count({
        where: { expiryDate: { lte: now } },
      }),
      this.prisma.insurance.count({
        where: { expiryDate: { lte: now } },
      }),
      this.prisma.visa.count({
        where: { expiryDate: { gt: expiringThreshold } },
      }),
      this.prisma.insurance.count({
        where: { expiryDate: { gt: expiringThreshold } },
      }),
    ]);

    return {
      summary: {
        totalPeople,
        totalVisas,
        totalInsurances,
      },
      visas: {
        total: totalVisas,
        valid: validVisas,
        expiring: expiringVisas,
        expired: expiredVisas,
      },
      insurances: {
        total: totalInsurances,
        valid: validInsurances,
        expiring: expiringInsurances,
        expired: expiredInsurances,
      },
    };
  }

  async getRecentActivity() {
    const [recentPeople, recentVisas, recentInsurances] = await Promise.all([
      this.prisma.person.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.visa.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: { person: true },
      }),
      this.prisma.insurance.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: { person: true },
      }),
    ]);

    return {
      people: recentPeople,
      visas: recentVisas,
      insurances: recentInsurances,
    };
  }
}
