import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Evento } from '../evento/evento.entity';
import { Inscricao } from '../inscricao/inscricao.entity';

@Injectable()
export class RelatorioService {
  constructor(
    @InjectRepository(Evento)
    private readonly eventoRepository: Repository<Evento>,
    @InjectRepository(Inscricao)
    private readonly inscricaoRepository: Repository<Inscricao>,
  ) {}

  async gerarResumo() {
    const [eventos, totaisPorEvento] = await Promise.all([
      this.eventoRepository.find({
        relations: { sessoes: true },
        order: { sessoes: { inicioSessao: 'ASC' } },
      }),
      this.inscricaoRepository
        .createQueryBuilder('inscricao')
        .select('inscricao.idEvento', 'idEvento')
        .addSelect('COUNT(inscricao.id)', 'total')
        .groupBy('inscricao.idEvento')
        .getRawMany<{ idEvento: number | string; total: number | string }>(),
    ]);

    const inscricoesPorEvento = new Map(
      totaisPorEvento.map(({ idEvento, total }) => [
        Number(idEvento),
        Number(total),
      ]),
    );

    const lista = eventos.map((evento) => {
      const inscritos = inscricoesPorEvento.get(evento.id) ?? 0;
      return {
        id: evento.id,
        titulo: evento.titulo,
        dataInicio: evento.sessoes[0]?.inicioSessao ?? null,
        capacidade: evento.capacidade,
        inscritos,
        vagasRestantes: Math.max(evento.capacidade - inscritos, 0),
        ocupacao:
          evento.capacidade > 0
            ? Math.round((inscritos / evento.capacidade) * 100)
            : 0,
      };
    });

    const totalInscritos = lista.reduce(
      (total, evento) => total + evento.inscritos,
      0,
    );
    const capacidadeTotal = lista.reduce(
      (total, evento) => total + evento.capacidade,
      0,
    );

    return {
      eventos: lista,
      totalEventos: lista.length,
      totalInscritos,
      capacidadeTotal,
      ocupacaoGeral:
        capacidadeTotal > 0
          ? Math.round((totalInscritos / capacidadeTotal) * 100)
          : 0,
      geradoEm: new Date(),
    };
  }
}
