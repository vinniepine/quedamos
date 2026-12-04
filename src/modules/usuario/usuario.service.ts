import {
  Injectable,
  NotFoundException,
  ConflictException
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Usuario } from './usuario.entity';
import { CreateUsuarioDto } from './DTO/create-usuario.dto';
import { UpdateUsuarioDto } from './DTO/update-usuario.dto';


@Injectable()
export class UsuarioService {

  constructor(
    @InjectRepository(Usuario)
    private readonly usuarioRepository: Repository<Usuario>
  ) {}


  async listarTodos(): Promise<Usuario[]> {

    return this.usuarioRepository.find({
      order: {
        nome_usuario: 'ASC'
      }
    });
  }

  async listarParaExibicao(): Promise<
    Pick<
      Usuario,
      | 'pk_id_usuario'
      | 'nome_usuario'
      | 'email_usuario'
      | 'tipo_usuario'
      | 'telefone_usuario'
      | 'data_cadastro_usuario'
    >[]
  > {
    return this.usuarioRepository.find({
      select: {
        pk_id_usuario: true,
        nome_usuario: true,
        email_usuario: true,
        tipo_usuario: true,
        telefone_usuario: true,
        data_cadastro_usuario: true,
      },
      order: {
        nome_usuario: 'ASC',
      },
    });
  }


  async buscarPorId(id: number): Promise<Usuario> {

    const usuario = await this.usuarioRepository.findOne({
      where: {
        pk_id_usuario: id
      }
    });

    if (!usuario) {
      throw new NotFoundException('Usuário não encontrado.');
    }

    return usuario;
  }


  async buscarPorEmail(email: string): Promise<Usuario | null> {

    return this.usuarioRepository.findOne({
      where: {
        email_usuario: email
      }
    });
  }


  async criar(dados: CreateUsuarioDto): Promise<Usuario> {

    const emailExistente = await this.buscarPorEmail(
      dados.email_usuario
    );

    if (emailExistente) {
      throw new ConflictException(
        'Já existe um usuário com este e-mail.'
      );
    }

    const usuario = this.usuarioRepository.create(dados);

    return this.usuarioRepository.save(usuario);
  }


  async atualizar(
    id: number,
    dados: UpdateUsuarioDto
  ): Promise<Usuario> {

    const usuario = await this.buscarPorId(id);

    this.usuarioRepository.merge(
      usuario,
      dados
    );

    return this.usuarioRepository.save(usuario);
  }


  async remover(id: number): Promise<void> {

    const usuario = await this.buscarPorId(id);

    await this.usuarioRepository.remove(usuario);
  }
}