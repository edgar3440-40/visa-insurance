import { IsString, IsDateString, IsOptional } from 'class-validator';

export class CreateVisaDto {
  @IsString()
  personId: string = '';

  @IsString()
  documentNo: string = '';

  @IsString()
  visaType: string = '';

  @IsDateString()
  issuedDate: string = '';

  @IsDateString()
  expiryDate: string = '';

  @IsString()
  @IsOptional()
  notes?: string;
}

export class UpdateVisaDto {
  @IsString()
  @IsOptional()
  visaType?: string;

  @IsDateString()
  @IsOptional()
  issuedDate?: string;

  @IsDateString()
  @IsOptional()
  expiryDate?: string;

  @IsString()
  @IsOptional()
  notes?: string;
}
