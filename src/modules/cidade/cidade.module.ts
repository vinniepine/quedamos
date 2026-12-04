import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Cidade } from './cidade.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Cidade
    ])
  ],
  exports: [
    TypeOrmModule
  ]
})
export class CidadeModule {}