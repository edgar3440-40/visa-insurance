import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { PeopleModule } from './people/people.module';
import { VisasModule } from './visas/visas.module';
import { InsurancesModule } from './insurances/insurances.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { DocumentExpiryModule } from './document-expiry/document-expiry.module';
import { ExcelModule } from './excel/excel.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    ScheduleModule.forRoot(),
    PrismaModule,
    AuthModule,
    UsersModule,
    PeopleModule,
    VisasModule,
    InsurancesModule,
    DashboardModule,
    DocumentExpiryModule,
    ExcelModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
