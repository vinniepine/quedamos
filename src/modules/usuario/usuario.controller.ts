import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  ParseIntPipe,
  Render,
  Redirect,
} from '@nestjs/common';
import { ValidationView } from 'nest-validation-view';

import { UsuarioService } from './usuario.service';
import { CreateUsuarioDto } from './DTO/create-usuario.dto';
import { UpdateUsuarioDto } from './DTO/update-usuario.dto';
import { TipoUsuario } from './usuario.entity';


@Controller('usuarios')
export class UsuarioController {

  constructor(
    private readonly usuarioService: UsuarioService
  ) {}


  @Get()
  @Render('usuario/index')
  async listarTodos() {
    const usuarios = await this.usuarioService.listarParaExibicao();
    return {
      usuarios,
      titulo: 'Usuários',
    };
  }

  @Get('novo')
  @Render('usuario/formulario')
  formularioNovo() {
    return {
      titulo: 'Cadastrar usuário',
      tiposUsuario: Object.values(TipoUsuario),
    };
  }

  @Post('novo')
  @Redirect('/usuarios', 303)
  @ValidationView('usuario/formulario', ({ errors }) => ({
    titulo: 'Cadastrar usuário',
    tiposUsuario: Object.values(TipoUsuario),
    errors,
  }))
  criarPelaTela(@Body() dados: CreateUsuarioDto) {
    return this.usuarioService.criar(dados);
  }

  @Get(':id')
  buscarPorId(
    @Param('id', ParseIntPipe) id: number
  ) {
    return this.usuarioService.buscarPorId(id);
  }


  @Post()
  criar(
    @Body() dados: CreateUsuarioDto
  ) {
    return this.usuarioService.criar(dados);
  }


  @Put(':id')
  atualizar(
    @Param('id', ParseIntPipe) id: number,
    @Body() dados: UpdateUsuarioDto
  ) {
    return this.usuarioService.atualizar(
      id,
      dados
    );
  }


  @Delete(':id')
  remover(
    @Param('id', ParseIntPipe) id: number
  ) {
    return this.usuarioService.remover(id);
  }
}