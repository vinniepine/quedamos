import { Global, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { DataSource } from 'typeorm';
import { databaseProviders } from './database.providers';

@Global()
@Module({
  imports: [ConfigModule],
  providers: [...databaseProviders],
  exports: [DataSource],
})
export class DatabaseModule {}
