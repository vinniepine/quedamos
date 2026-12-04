import { Controller, Get, Render } from '@nestjs/common';
import { RelatorioService } from './relatorio.service';

@Controller('relatorios')
export class RelatorioController {
  constructor(private readonly relatorioService: RelatorioService) {}

  @Get()
  @Render('relatorio/index')
  async index() {
    return {
      titulo: 'Relatório de eventos',
      ...(await this.relatorioService.gerarResumo()),
    };
  }
}
