import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Evento } from '../evento/evento.entity';
import { Inscricao } from '../inscricao/inscricao.entity';
import { RelatorioController } from './relatorio.controller';
import { RelatorioService } from './relatorio.service';

@Module({
  imports: [TypeOrmModule.forFeature([Evento, Inscricao])],
  controllers: [RelatorioController],
  providers: [RelatorioService],
})
export class RelatorioModule {}
