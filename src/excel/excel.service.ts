import { Injectable, BadRequestException } from '@nestjs/common';
import * as ExcelJS from 'exceljs';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ExcelService {
  constructor(private prisma: PrismaService) {}

  /**
   * Export all visa data to Excel
   */
  async exportVisas(expiringOnly: boolean = false) {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Visas');

    // Set columns
    worksheet.columns = [
      { header: 'First Name', key: 'firstName', width: 15 },
      { header: 'Last Name', key: 'lastName', width: 15 },
      { header: 'Email', key: 'email', width: 20 },
      { header: 'Phone', key: 'phone', width: 15 },
      { header: 'Document No', key: 'documentNo', width: 15 },
      { header: 'Visa Type', key: 'visaType', width: 15 },
      { header: 'Issued Date', key: 'issuedDate', width: 12 },
      { header: 'Expiry Date', key: 'expiryDate', width: 12 },
      { header: 'Status', key: 'status', width: 10 },
      { header: 'Notes', key: 'notes', width: 20 },
    ];

    // Get data
    let visas = await this.prisma.visa.findMany({
      include: { person: true },
      orderBy: { expiryDate: 'asc' },
    });

    if (expiringOnly) {
      const now = new Date();
      const expiringThreshold = new Date(
        now.getTime() + 30 * 24 * 60 * 60 * 1000,
      );
      visas = visas.filter(
        (v) => v.expiryDate > now && v.expiryDate <= expiringThreshold,
      );
    }

    // Add rows
    visas.forEach((visa) => {
      worksheet.addRow({
        firstName: visa.person.firstName,
        lastName: visa.person.lastName,
        email: visa.person.email,
        phone: visa.person.phone,
        documentNo: visa.documentNo,
        visaType: visa.visaType,
        issuedDate: visa.issuedDate.toISOString().split('T')[0],
        expiryDate: visa.expiryDate.toISOString().split('T')[0],
        status: visa.status,
        notes: visa.notes,
      });
    });

    return await workbook.xlsx.writeBuffer();
  }

  /**
   * Export all insurance data to Excel
   */
  async exportInsurances(expiringOnly: boolean = false) {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Insurances');

    // Set columns
    worksheet.columns = [
      { header: 'First Name', key: 'firstName', width: 15 },
      { header: 'Last Name', key: 'lastName', width: 15 },
      { header: 'Email', key: 'email', width: 20 },
      { header: 'Phone', key: 'phone', width: 15 },
      { header: 'Policy No', key: 'policyNo', width: 15 },
      { header: 'Insurance Type', key: 'insuranceType', width: 15 },
      { header: 'Provider', key: 'provider', width: 15 },
      { header: 'Issued Date', key: 'issuedDate', width: 12 },
      { header: 'Expiry Date', key: 'expiryDate', width: 12 },
      { header: 'Status', key: 'status', width: 10 },
      { header: 'Notes', key: 'notes', width: 20 },
    ];

    // Get data
    let insurances = await this.prisma.insurance.findMany({
      include: { person: true },
      orderBy: { expiryDate: 'asc' },
    });

    if (expiringOnly) {
      const now = new Date();
      const expiringThreshold = new Date(
        now.getTime() + 30 * 24 * 60 * 60 * 1000,
      );
      insurances = insurances.filter(
        (i) => i.expiryDate > now && i.expiryDate <= expiringThreshold,
      );
    }

    // Add rows
    insurances.forEach((insurance) => {
      worksheet.addRow({
        firstName: insurance.person.firstName,
        lastName: insurance.person.lastName,
        email: insurance.person.email,
        phone: insurance.person.phone,
        policyNo: insurance.policyNo,
        insuranceType: insurance.insuranceType,
        provider: insurance.provider,
        issuedDate: insurance.issuedDate.toISOString().split('T')[0],
        expiryDate: insurance.expiryDate.toISOString().split('T')[0],
        status: insurance.status,
        notes: insurance.notes,
      });
    });

    return await workbook.xlsx.writeBuffer();
  }

  /**
   * Import people, visas, and insurances from Excel
   */
  async importFromExcel(file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }

    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(file.buffer as Buffer);

    const results = {
      peopleCreated: 0,
      visasCreated: 0,
      insurancesCreated: 0,
      errors: [] as string[],
    };

    // Process People sheet
    const peopleSheet = workbook.getWorksheet('People');
    if (peopleSheet) {
      peopleSheet.eachRow(async (row, rowNumber) => {
        if (rowNumber === 1) return; // Skip header

        try {
          const personData = {
            firstName: row.getCell('A').value?.toString() || '',
            lastName: row.getCell('B').value?.toString() || '',
            email: row.getCell('C').value?.toString() || undefined,
            phone: row.getCell('D').value?.toString() || undefined,
            notes: row.getCell('E').value?.toString() || undefined,
          };

          if (!personData.firstName || !personData.lastName) {
            throw new Error('First name and last name are required');
          }

          await this.prisma.person.create({ data: personData });
          results.peopleCreated++;
        } catch (error) {
          results.errors.push(`Row ${rowNumber}: ${error.message}`);
        }
      });
    }

    // Process Visas sheet
    const visasSheet = workbook.getWorksheet('Visas');
    if (visasSheet) {
      visasSheet.eachRow(async (row, rowNumber) => {
        if (rowNumber === 1) return; // Skip header

        try {
          const firstName = row.getCell('A').value?.toString() || '';
          const lastName = row.getCell('B').value?.toString() || '';

          const person = await this.prisma.person.findFirst({
            where: { firstName, lastName },
          });

          if (!person) {
            throw new Error(`Person not found: ${firstName} ${lastName}`);
          }

          const visaData = {
            personId: person.id,
            documentNo: row.getCell('E').value?.toString() || '',
            visaType: row.getCell('F').value?.toString() || '',
            issuedDate: this.parseDate(row.getCell('G').value),
            expiryDate: this.parseDate(row.getCell('H').value),
            notes: row.getCell('J').value?.toString() || undefined,
          };

          if (
            !visaData.documentNo ||
            !visaData.visaType ||
            !visaData.issuedDate ||
            !visaData.expiryDate
          ) {
            throw new Error('Missing required visa fields');
          }

          await this.prisma.visa.create({ data: visaData });
          results.visasCreated++;
        } catch (error) {
          results.errors.push(`Row ${rowNumber}: ${error.message}`);
        }
      });
    }

    // Process Insurances sheet
    const insurancesSheet = workbook.getWorksheet('Insurances');
    if (insurancesSheet) {
      insurancesSheet.eachRow(async (row, rowNumber) => {
        if (rowNumber === 1) return; // Skip header

        try {
          const firstName = row.getCell('A').value?.toString() || '';
          const lastName = row.getCell('B').value?.toString() || '';

          const person = await this.prisma.person.findFirst({
            where: { firstName, lastName },
          });

          if (!person) {
            throw new Error(`Person not found: ${firstName} ${lastName}`);
          }

          const insuranceData = {
            personId: person.id,
            policyNo: row.getCell('E').value?.toString() || '',
            insuranceType: row.getCell('F').value?.toString() || '',
            provider: row.getCell('G').value?.toString() || '',
            issuedDate: this.parseDate(row.getCell('H').value),
            expiryDate: this.parseDate(row.getCell('I').value),
            notes: row.getCell('K').value?.toString() || undefined,
          };

          if (
            !insuranceData.policyNo ||
            !insuranceData.insuranceType ||
            !insuranceData.provider ||
            !insuranceData.issuedDate ||
            !insuranceData.expiryDate
          ) {
            throw new Error('Missing required insurance fields');
          }

          await this.prisma.insurance.create({ data: insuranceData });
          results.insurancesCreated++;
        } catch (error) {
          results.errors.push(`Row ${rowNumber}: ${error.message}`);
        }
      });
    }

    return results;
  }

  private parseDate(value: any): Date {
    if (!value) {
      throw new Error('Date is required');
    }

    if (value instanceof Date) {
      return value;
    }

    const date = new Date(value);
    if (isNaN(date.getTime())) {
      throw new Error(`Invalid date: ${value}`);
    }

    return date;
  }
}
