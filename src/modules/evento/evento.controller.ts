import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Render,
  Put,
  Redirect,
  Query,
} from '@nestjs/common';

import { EventoService } from './evento.service';
import { CreateLocalDto } from './dtos/create-local.dto';
import { CreateEventoDto } from './dtos/create-evento.dto';
import { CreateInscricaoDto } from './dtos/create-inscricao.dto';

@Controller('eventos')
export class EventoController {

  constructor(
    private readonly eventoService: EventoService
  ) {}

  @Get()
  @Render('evento/eventos')
  async listarEventos(@Query('q') filtro?: string) {
    const busca = filtro?.trim() ?? '';
    const eventos = await this.eventoService.ListarTodos(busca);
    return {
      eventos,
      filtro: busca,
    };
  }

  @Get('novo')
  @Render('evento/formulario.ejs')
  async formulario() {
    const estados = await this.eventoService.listarEstados();
    const categorias = await this.eventoService.ListarCategorias();
    const usuarios = await this.eventoService.listarUsuariosParaOrganizador();
    return {
      titulo: 'Cadastrar evento',
      estados,
      categorias,
      organizadores: usuarios,
      usuarios,
    };
  }

  @Get(':id')
  @Render('evento/detalhes')
  async detalhes(@Param('id', ParseIntPipe) id: number) {
    const evento = await this.eventoService.buscarEvento(id);
    const totalInscritos = await this.eventoService.contarInscricoes(id);
    const sessoes = evento.sessoes ?? [];
    return {
      titulo: evento.titulo,
      evento,
      dataInicioEvento: sessoes[0]?.inicioSessao,
      dataFimEvento: sessoes.reduce<Date | undefined>(
        (ultima, sessao) =>
          !ultima || sessao.fimSessao > ultima ? sessao.fimSessao : ultima,
        undefined,
      ),
      totalInscritos,
      vagasRestantes: Math.max(evento.capacidade - totalInscritos, 0),
    };
  }

  @Post(':id/inscricoes')
  async inscrever(
    @Param('id', ParseIntPipe) id: number,
    @Body() dados: CreateInscricaoDto,
  ) {
    return this.eventoService.inscrever(id, dados);
  }

  @Get(':id/editar')
  @Render('evento/formulario.ejs')
  async formularioEdicao(@Param('id', ParseIntPipe) id: number) {
    const evento = await this.eventoService.buscarEvento(id);
    const estado = evento.local.cidade.estado;
    const [estados, categorias, usuarios, cidades, locais] = await Promise.all([
      this.eventoService.listarEstados(),
      this.eventoService.ListarCategorias(),
      this.eventoService.listarUsuariosParaOrganizador(),
      this.eventoService.listarCidadesPorEstado(estado.pk_id_estado),
      this.eventoService.listarLocaisPorCidade(evento.local.cidade.pk_id_cidade),
    ]);

    return {
      titulo: 'Editar evento',
      evento,
      estados,
      categorias,
      organizadores: usuarios,
      usuarios,
      cidades,
      locais,
    };
  }

  @Get('estados/:id/cidades')
  async cidadesPorEstado(
    @Param('id', ParseIntPipe) id: number
  ) {
    return this.eventoService.listarCidadesPorEstado(id);
  }

  @Get('cidades/:id/locais')
  async locaisPorCidade(
    @Param('id', ParseIntPipe) id: number
  ) {
    return this.eventoService.listarLocaisPorCidade(id);
  }

  @Get('locais/:id')
  async buscarLocal(@Param('id', ParseIntPipe) id: number) {
    return this.eventoService.buscarLocal(id);
  }

  @Post('cidades/:id/locais')
  async cadastrarLocal(
    @Param('id', ParseIntPipe) idCidade: number,
    @Body() localData: CreateLocalDto,
  ) {
    return this.eventoService.criarLocal(idCidade, localData);
  }

  @Put('locais/:id')
  async atualizarLocal(
    @Param('id', ParseIntPipe) id: number,
    @Body() localData: CreateLocalDto,
  ) {
    return this.eventoService.atualizarLocal(id, localData);
  }

  @Post()
  @Redirect('/eventos', 303)
  async cadastrarEvento(@Body() eventoData: CreateEventoDto) {
    await this.eventoService.criarEvento(eventoData);
  }

  @Post(':id/editar')
  @Redirect('/eventos', 303)
  async atualizarEvento(
    @Param('id', ParseIntPipe) id: number,
    @Body() eventoData: CreateEventoDto,
  ) {
    await this.eventoService.atualizarEvento(id, eventoData);
  }
}
