import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Inject } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, In, Repository } from 'typeorm';
import { Categoria } from '../categoria/categoria.entity';
import { Estado } from '../estado/estado.entity';
import { Cidade } from '../cidade/cidade.entity';
import { Local } from '../local/local.entity';
import { Evento } from './evento.entity';
import { CreateLocalDto } from './dtos/create-local.dto';
import { CreateEventoDto } from './dtos/create-evento.dto';
import { Usuario } from '../usuario/usuario.entity';
import { Inscricao } from '../inscricao/inscricao.entity';
import { CreateInscricaoDto } from './dtos/create-inscricao.dto';
import { Sessao } from '../sessao/sessao.entity';
import { CreateSessaoDto } from './dtos/create-sessao.dto';


@Injectable()
export class EventoService {

  constructor(

    @InjectRepository(Evento)
    private readonly eventoRepository: Repository<Evento>,

    @InjectRepository(Estado)
    private readonly estadoRepository: Repository<Estado>,

    @InjectRepository(Cidade)
    private readonly cidadeRepository: Repository<Cidade>,

    @InjectRepository(Local)
    private readonly localRepository: Repository<Local>,

    @InjectRepository(Categoria)
    private readonly categoriaRepository: Repository<Categoria>,

    @InjectRepository(Usuario)
    private readonly usuarioRepository: Repository<Usuario>,

    @Inject(DataSource)
    private readonly dataSource: DataSource,

    @InjectRepository(Inscricao)
    private readonly inscricaoRepository: Repository<Inscricao>

  ) {}


  // ==========================================
  // EVENTOS
  // ==========================================

  async ListarTodos(filtro = '') {
    const consulta = this.eventoRepository
      .createQueryBuilder('evento')
      .leftJoinAndSelect('evento.local', 'local')
      .leftJoinAndSelect('local.cidade', 'cidade')
      .leftJoinAndSelect('cidade.estado', 'estado')
      .leftJoinAndSelect('evento.organizador', 'organizador')
      .leftJoinAndSelect('evento.categorias', 'categoria')
      .innerJoinAndSelect(
        'evento.sessoes',
        'sessao',
        'sessao.fimSessao >= :agora',
        { agora: new Date() },
      );

    if (filtro) {
      consulta.andWhere(
        '(LOWER(evento.titulo) LIKE LOWER(:termo) OR LOWER(local.nome_local) LIKE LOWER(:termo))',
        { termo: `%${filtro}%` },
      );
    }

    return consulta.orderBy('sessao.inicioSessao', 'ASC').getMany();
  }

  async buscarEvento(id: number): Promise<Evento> {
    const evento = await this.eventoRepository.findOne({
      where: { id },
      relations: {
        local: {
          cidade: {
            estado: true,
          },
        },
        organizador: true,
        sessoes: { palestrante: true },
        categorias: true,
      },
      order: { sessoes: { inicioSessao: 'ASC' } },
    });

    if (!evento) {
      throw new NotFoundException('Evento não encontrado.');
    }

    return evento;
  }

  async contarInscricoes(idEvento: number): Promise<number> {
    return this.inscricaoRepository.count({
      where: { idEvento },
    });
  }

  async inscrever(idEvento: number, dados: CreateInscricaoDto): Promise<{
    inscrito: Inscricao;
    totalInscritos: number;
    vagasRestantes: number;
    sessoesSelecionadas: number;
  }> {
    return this.dataSource.transaction(async (manager) => {
      const eventoRepository = manager.getRepository(Evento);
      const inscricaoRepository = manager.getRepository(Inscricao);
      const sessaoRepository = manager.getRepository(Sessao);
      const evento = await eventoRepository.findOne({
        where: { id: idEvento },
        lock: { mode: 'pessimistic_write' },
      });

      if (!evento) {
        throw new NotFoundException('Evento não encontrado.');
      }

      const sessoesDoEvento = await sessaoRepository.find({
        where: { idEvento },
        select: { id: true, inicioSessao: true, fimSessao: true },
      });
      if (sessoesDoEvento.length === 0) {
        throw new ConflictException(
          'Este evento ainda não possui sessões disponíveis para inscrição.',
        );
      }

      const fimEvento = Math.max(
        ...sessoesDoEvento.map((sessao) => sessao.fimSessao.getTime()),
      );
      if (fimEvento < Date.now()) {
        throw new BadRequestException('As inscrições para este evento estão encerradas.');
      }

      const idsSessoes = dados.ids_sessoes ?? [];

      if (idsSessoes.length === 0) {
        throw new BadRequestException(
          'Selecione pelo menos uma sessão para concluir a inscrição.',
        );
      }

      const sessoesSelecionadas = await sessaoRepository.find({
        where: { idEvento, id: In(idsSessoes) },
        select: { id: true },
      });

      if (sessoesSelecionadas.length !== idsSessoes.length) {
        throw new BadRequestException(
          'Uma ou mais sessões selecionadas não pertencem a este evento.',
        );
      }

      const cpf = dados.cpf_inscrito;
      const inscricaoExistente = await inscricaoRepository
        .createQueryBuilder('inscricao')
        .where('inscricao.idEvento = :idEvento', { idEvento })
        .andWhere('inscricao.cpfInscrito = :cpf', { cpf })
        .getOne();

      if (inscricaoExistente) {
        throw new ConflictException('Este CPF já está inscrito neste evento.');
      }

      const totalAtual = await inscricaoRepository.count({
        where: { idEvento },
      });

      if (totalAtual >= evento.capacidade) {
        throw new ConflictException('As vagas para este evento estão esgotadas.');
      }

      const inscrito = await inscricaoRepository.save(
        inscricaoRepository.create({
          idEvento,
          nomeInscrito: dados.nome_inscrito.trim(),
          telefoneInscrito: dados.telefone_inscrito,
          emailInscrito: dados.email_inscrito.trim(),
          cpfInscrito: cpf,
        }),
      );

      for (const sessao of sessoesSelecionadas) {
        await manager.query(
          `INSERT INTO inscricao_sessao
            (fk_id_inscricao_evento, fk_id_sessao, fk_id_evento, status_inscricao)
           VALUES (?, ?, ?, 'PENDENTE')`,
          [inscrito.id, sessao.id, idEvento],
        );
      }

      const totalInscritos = totalAtual + 1;

      return {
        inscrito,
        totalInscritos,
        vagasRestantes: evento.capacidade - totalInscritos,
        sessoesSelecionadas: sessoesSelecionadas.length,
      };
    });
  }


  // ==========================================
  // ESTADOS
  // ==========================================

  async listarEstados() {

    return this.estadoRepository.find({

      order: {
        nome_estado: 'ASC'
      }
    });

  }

  async listarUsuariosParaOrganizador(): Promise<Pick<Usuario, 'pk_id_usuario' | 'nome_usuario'>[]> {
    return this.usuarioRepository.find({
      select: {
        pk_id_usuario: true,
        nome_usuario: true,
      },
      order: {
        nome_usuario: 'ASC',
      },
    });
  }


  // ==========================================
  // CIDADES DE UM ESTADO
  // ==========================================

  async listarCidadesPorEstado(idEstado: number) {
    return this.cidadeRepository.find({
      where: {
        estado: {
          pk_id_estado: idEstado
        }

      },
      order: {
        nome_cidade: 'ASC'
      }

    });

  }


  // ==========================================
  // LOCAIS DE UMA CIDADE
  // ==========================================

  async listarLocaisPorCidade(idCidade: number) {

    return this.localRepository.find({

      where: {

        cidade: {
          pk_id_cidade: idCidade
        }

      },

      order: {
        nome_local: 'ASC'
      }

    });

  }

  async criarLocal(idCidade: number, localData: CreateLocalDto): Promise<Local> {
    const cidade = await this.cidadeRepository.findOneBy({
      pk_id_cidade: idCidade,
    });

    if (!cidade) {
      throw new NotFoundException('Cidade não encontrada.');
    }

    const novoLocal = this.localRepository.create({
      fk_id_cidade_local: idCidade,
      nome_local: localData.nome_local.trim(),
      endereco_local: localData.endereco_local.trim(),
      numero_local: localData.numero_local || null,
      bairro_local: '',
    });

    return this.localRepository.save(novoLocal);
  }

  async buscarLocal(idLocal: number): Promise<Local> {
    const local = await this.localRepository.findOneBy({
      pk_id_local: idLocal,
    });

    if (!local) {
      throw new NotFoundException('Local não encontrado.');
    }

    return local;
  }

  async atualizarLocal(
    idLocal: number,
    localData: CreateLocalDto,
  ): Promise<Local> {
    const local = await this.buscarLocal(idLocal);
    local.nome_local = localData.nome_local.trim();
    local.endereco_local = localData.endereco_local.trim();
    local.numero_local = localData.numero_local || null;

    return this.localRepository.save(local);
  }

  async criarEvento(eventoData: CreateEventoDto): Promise<Evento> {
    const [organizador, local] = await Promise.all([
      this.usuarioRepository.findOneBy({
        pk_id_usuario: eventoData.fk_id_organizador,
      }),
      this.localRepository.findOneBy({
        pk_id_local: eventoData.fk_id_local,
      }),
    ]);

    if (!organizador) {
      throw new NotFoundException('Organizador não encontrado.');
    }

    if (!local) {
      throw new NotFoundException('Local não encontrado.');
    }

    this.validarSessoes(eventoData);

    return this.dataSource.transaction(async (manager) => {
      const eventoRepository = manager.getRepository(Evento);
      const sessaoRepository = manager.getRepository(Sessao);
      const usuarioRepository = manager.getRepository(Usuario);
      const categorias = await this.buscarCategoriasParaEvento(
        manager.getRepository(Categoria),
        eventoData.categorias,
      );
      const novoEvento = await eventoRepository.save(
        eventoRepository.create({
          idOrganizador: organizador.pk_id_usuario,
          idLocal: local.pk_id_local,
          titulo: eventoData.titulo_evento.trim(),
          descricao: eventoData.descricao_evento.trim(),
          capacidade: eventoData.capacidade_evento,
          categorias,
        }),
      );

      await this.salvarSessoes(
        sessaoRepository,
        usuarioRepository,
        novoEvento.id,
        eventoData.sessoes ?? [],
      );

      return novoEvento;
    });
  }

  async atualizarEvento(id: number, eventoData: CreateEventoDto): Promise<Evento> {
    const [organizador, local] = await Promise.all([
      this.usuarioRepository.findOneBy({
        pk_id_usuario: eventoData.fk_id_organizador,
      }),
      this.localRepository.findOneBy({
        pk_id_local: eventoData.fk_id_local,
      }),
    ]);

    if (!organizador) {
      throw new NotFoundException('Organizador não encontrado.');
    }

    if (!local) {
      throw new NotFoundException('Local não encontrado.');
    }

    this.validarSessoes(eventoData);

    return this.dataSource.transaction(async (manager) => {
      const eventoRepository = manager.getRepository(Evento);
      const sessaoRepository = manager.getRepository(Sessao);
      const usuarioRepository = manager.getRepository(Usuario);
      const categoriaRepository = manager.getRepository(Categoria);
      const evento = await eventoRepository.findOne({
        where: { id },
        relations: { sessoes: { palestrante: true }, categorias: true },
        order: { sessoes: { inicioSessao: 'ASC' } },
      });

      if (!evento) {
        throw new NotFoundException('Evento não encontrado.');
      }

      evento.idOrganizador = organizador.pk_id_usuario;
      evento.idLocal = local.pk_id_local;
      evento.titulo = eventoData.titulo_evento.trim();
      evento.descricao = eventoData.descricao_evento.trim();
      evento.capacidade = eventoData.capacidade_evento;
      evento.categorias = await this.buscarCategoriasParaEvento(
        categoriaRepository,
        eventoData.categorias,
      );
      await eventoRepository.save(evento);

      await this.salvarSessoes(
        sessaoRepository,
        usuarioRepository,
        evento.id,
        eventoData.sessoes ?? [],
        evento.sessoes,
      );

      return evento;
    });
  }

  private async buscarCategoriasParaEvento(
    categoriaRepository: Repository<Categoria>,
    ids: number[] = [],
  ): Promise<Categoria[]> {
    if (ids.length === 0) {
      return [];
    }

    const categorias = await categoriaRepository.findBy({
      pk_id_categoria: In(ids),
    });
    if (categorias.length !== ids.length) {
      throw new BadRequestException(
        'Uma ou mais categorias selecionadas não existem.',
      );
    }

    return categorias;
  }

  private validarSessoes(eventoData: CreateEventoDto): void {
    if (eventoData.sessoes.length === 0) {
      throw new BadRequestException('Adicione pelo menos uma sessão ao evento.');
    }

    for (const sessao of eventoData.sessoes) {
      if (sessao.fim_sessao <= sessao.inicio_sessao) {
        throw new BadRequestException(
          'O término de cada sessão deve ser posterior ao início.',
        );
      }
    }
  }

  private async salvarSessoes(
    sessaoRepository: Repository<Sessao>,
    usuarioRepository: Repository<Usuario>,
    idEvento: number,
    sessoes: CreateSessaoDto[],
    sessoesExistentes: Sessao[] = [],
  ): Promise<void> {
    const existentesPorId = new Map(
      sessoesExistentes.map((sessao) => [sessao.id, sessao]),
    );
    const idsRecebidos = new Set<number>();
    const paraSalvar: Sessao[] = [];
    const idsPalestrantes = [
      ...new Set(
        sessoes
          .map((sessao) => sessao.fk_id_palestrante)
          .filter((id): id is number => id !== undefined),
      ),
    ];
    const palestrantes = idsPalestrantes.length
      ? await usuarioRepository.findBy({ pk_id_usuario: In(idsPalestrantes) })
      : [];
    const palestrantesPorId = new Map(
      palestrantes.map((usuario) => [usuario.pk_id_usuario, usuario]),
    );

    if (palestrantesPorId.size !== idsPalestrantes.length) {
      throw new BadRequestException(
        'Um ou mais palestrantes selecionados não existem.',
      );
    }

    for (const dados of sessoes) {
      let sessao: Sessao;
      if (dados.id_sessao !== undefined) {
        const existente = existentesPorId.get(dados.id_sessao);
        if (!existente) {
          throw new BadRequestException(
            'Uma das sessões informadas não pertence a este evento.',
          );
        }
        idsRecebidos.add(existente.id);
        sessao = existente;
      } else {
        sessao = sessaoRepository.create({ idEvento });
      }

      sessao.idEvento = idEvento;
      sessao.tituloSessao = dados.titulo_sessao.trim();
      sessao.inicioSessao = dados.inicio_sessao;
      sessao.fimSessao = dados.fim_sessao;
      sessao.descricaoSessao = dados.descricao_sessao?.trim() || null;
      sessao.salaSessao = dados.sala_sessao?.trim() || null;
      const palestrante =
        dados.fk_id_palestrante === undefined
          ? null
          : palestrantesPorId.get(dados.fk_id_palestrante);
      if (dados.fk_id_palestrante !== undefined && !palestrante) {
        throw new BadRequestException(
          'Um ou mais palestrantes selecionados não existem.',
        );
      }
      sessao.palestrante = palestrante ?? null;
      paraSalvar.push(sessao);
    }

    const removidas = sessoesExistentes.filter(
      (sessao) => !idsRecebidos.has(sessao.id),
    );
    if (removidas.length > 0) {
      const placeholders = removidas.map(() => '?').join(', ');
      const inscricoesAssociadas: Array<{ total: number | string }> =
        await sessaoRepository.manager.query(
          `SELECT COUNT(*) AS total FROM inscricao_sessao WHERE fk_id_sessao IN (${placeholders})`,
          removidas.map((sessao) => sessao.id),
        );

      if (Number(inscricoesAssociadas[0]?.total ?? 0) > 0) {
        throw new ConflictException(
          'Não é possível remover sessões que já possuem inscrições associadas.',
        );
      }

      await sessaoRepository.remove(removidas);
    }

    if (paraSalvar.length > 0) {
      await sessaoRepository.save(paraSalvar);
    }
  }

  async ListarCategorias(): Promise<Categoria[]> {
  return await this.categoriaRepository.find({
    order: {
      nome_categoria: 'ASC'
    }
  });

  } 
}