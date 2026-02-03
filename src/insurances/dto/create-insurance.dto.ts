import { IsString, IsDateString, IsOptional } from 'class-validator';

export class CreateInsuranceDto {
  @IsString()
  personId: string = '';

  @IsString()
  policyNo: string = '';

  @IsString()
  insuranceType: string = '';

  @IsString()
  provider: string = '';

  @IsDateString()
  issuedDate: string = '';

  @IsDateString()
  expiryDate: string = '';

  @IsString()
  @IsOptional()
  notes?: string;
}

export class UpdateInsuranceDto {
  @IsString()
  @IsOptional()
  insuranceType?: string;

  @IsString()
  @IsOptional()
  provider?: string;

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
