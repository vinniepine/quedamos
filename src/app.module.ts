import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DatabaseModule } from './config/database/database.module';
import { ProcessoModule } from './modules/processo/processo.module';
import { EventoModule } from './modules/evento/evento.module';
import { UsuarioModule } from './modules/usuario/usuario.module';
import { RelatorioModule } from './modules/relatorio/relatorio.module';
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ProcessoModule,
    EventoModule,
    UsuarioModule,
    RelatorioModule,
    DatabaseModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
