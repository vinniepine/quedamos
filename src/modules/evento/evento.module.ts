import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Evento } from './evento.entity';
import { EventoService } from './evento.service';
import { EventoController } from './evento.controller';
import { EstadoModule } from '../estado/estado.module';
import { CidadeModule } from '../cidade/cidade.module';
import { LocalModule } from '../local/local.module';
import { CategoriaModule } from '../categoria/categoria.module';
import { Usuario } from '../usuario/usuario.entity';
import { Inscricao } from '../inscricao/inscricao.entity';
import { Sessao } from '../sessao/sessao.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Evento, Usuario, Inscricao, Sessao]),
    EstadoModule,
    CidadeModule,
    LocalModule,
    CategoriaModule
  ],

  controllers: [
    EventoController
  ],

  providers: [
    EventoService
  ]
})
export class EventoModule {}