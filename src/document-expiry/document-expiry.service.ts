import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { PrismaService } from '../prisma/prisma.service';
import { DocumentStatus } from '@prisma/client';

@Injectable()
export class DocumentExpiryService {
  private readonly logger = new Logger(DocumentExpiryService.name);

  constructor(private prisma: PrismaService) {}

  /**
   * Updates document statuses based on expiry dates
   * Runs daily at midnight
   */
  @Cron('0 0 * * *')
  async updateDocumentStatuses() {
    this.logger.log('Starting document status update job');

    const now = new Date();
    const expiringDateThreshold = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000); // 30 days from now

    try {
      // Update visas
      const visaUpdates = await this.prisma.visa.updateMany({
        where: {
          expiryDate: {
            lte: now,
          },
        },
        data: {
          status: DocumentStatus.EXPIRED,
        },
      });

      const visaExpiringUpdates = await this.prisma.visa.updateMany({
        where: {
          AND: [
            {
              expiryDate: {
                gt: now,
              },
            },
            {
              expiryDate: {
                lte: expiringDateThreshold,
              },
            },
          ],
        },
        data: {
          status: DocumentStatus.EXPIRING,
        },
      });

      const visaValidUpdates = await this.prisma.visa.updateMany({
        where: {
          expiryDate: {
            gt: expiringDateThreshold,
          },
        },
        data: {
          status: DocumentStatus.VALID,
        },
      });

      // Update insurances
      const insuranceUpdates = await this.prisma.insurance.updateMany({
        where: {
          expiryDate: {
            lte: now,
          },
        },
        data: {
          status: DocumentStatus.EXPIRED,
        },
      });

      const insuranceExpiringUpdates = await this.prisma.insurance.updateMany({
        where: {
          AND: [
            {
              expiryDate: {
                gt: now,
              },
            },
            {
              expiryDate: {
                lte: expiringDateThreshold,
              },
            },
          ],
        },
        data: {
          status: DocumentStatus.EXPIRING,
        },
      });

      const insuranceValidUpdates = await this.prisma.insurance.updateMany({
        where: {
          expiryDate: {
            gt: expiringDateThreshold,
          },
        },
        data: {
          status: DocumentStatus.VALID,
        },
      });

      this.logger.log(
        `Document status update completed. ` +
        `Visas - Expired: ${visaUpdates.count}, Expiring: ${visaExpiringUpdates.count}, Valid: ${visaValidUpdates.count}. ` +
        `Insurances - Expired: ${insuranceUpdates.count}, Expiring: ${insuranceExpiringUpdates.count}, Valid: ${insuranceValidUpdates.count}`,
      );
    } catch (error) {
      this.logger.error('Failed to update document statuses', error);
    }
  }

  /**
   * Get visas expiring in the next 30 days
   */
  async getExpiringVisas() {
    const now = new Date();
    const expiringDateThreshold = new Date(
      now.getTime() + 30 * 24 * 60 * 60 * 1000,
    );

    return this.prisma.visa.findMany({
      where: {
        AND: [
          {
            expiryDate: {
              gt: now,
            },
          },
          {
            expiryDate: {
              lte: expiringDateThreshold,
            },
          },
        ],
      },
      include: { person: true },
      orderBy: { expiryDate: 'asc' },
    });
  }

  /**
   * Get insurances expiring in the next 30 days
   */
  async getExpiringInsurances() {
    const now = new Date();
    const expiringDateThreshold = new Date(
      now.getTime() + 30 * 24 * 60 * 60 * 1000,
    );

    return this.prisma.insurance.findMany({
      where: {
        AND: [
          {
            expiryDate: {
              gt: now,
            },
          },
          {
            expiryDate: {
              lte: expiringDateThreshold,
            },
          },
        ],
      },
      include: { person: true },
      orderBy: { expiryDate: 'asc' },
    });
  }

  /**
   * Get expired documents
   */
  async getExpiredDocuments() {
    const now = new Date();

    const expiredVisas = await this.prisma.visa.findMany({
      where: {
        expiryDate: {
          lte: now,
        },
      },
      include: { person: true },
    });

    const expiredInsurances = await this.prisma.insurance.findMany({
      where: {
        expiryDate: {
          lte: now,
        },
      },
      include: { person: true },
    });

    return {
      visas: expiredVisas,
      insurances: expiredInsurances,
    };
  }
}
