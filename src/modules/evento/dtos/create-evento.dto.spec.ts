import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';
import { CreateEventoDto } from './create-evento.dto';
import { CreateSessaoDto } from './create-sessao.dto';

describe('CreateEventoDto', () => {
  it('preserves and validates sessions serialized by the event form', () => {
    const dto = plainToInstance(CreateEventoDto, {
      titulo_evento: 'Evento de teste',
      descricao_evento: 'Descrição',
      fk_id_organizador: '1',
      fk_id_local: '1',
      capacidade_evento: '20',
      sessoes: JSON.stringify([
        {
          titulo_sessao: 'Sessão 1',
          fk_id_palestrante: '2',
          inicio_sessao: '2026-12-10T10:00',
          fim_sessao: '2026-12-10T11:00',
        },
        {
          titulo_sessao: 'Sessão 2',
          inicio_sessao: '2026-12-10T11:00',
          fim_sessao: '2026-12-10T12:00',
        },
      ]),
    });

    const errors = validateSync(dto, { whitelist: true });

    expect(errors).toHaveLength(0);
    expect(dto.sessoes).toHaveLength(2);
    expect(dto.sessoes[0]).toBeInstanceOf(CreateSessaoDto);
    expect(dto.sessoes[0].titulo_sessao).toBe('Sessão 1');
    expect(dto.sessoes[0].fk_id_palestrante).toBe(2);
    expect(dto.sessoes[0].inicio_sessao).toBeInstanceOf(Date);
    expect(dto.sessoes[1].titulo_sessao).toBe('Sessão 2');
    expect(dto.sessoes[1].fim_sessao).toBeInstanceOf(Date);
  });

  it('accepts a session without a selected speaker', () => {
    const dto = plainToInstance(CreateEventoDto, {
      titulo_evento: 'Evento de teste',
      descricao_evento: 'Descrição',
      fk_id_organizador: '1',
      fk_id_local: '1',
      capacidade_evento: '20',
      sessoes: JSON.stringify([
        {
          titulo_sessao: 'Sessão sem palestrante',
          fk_id_palestrante: '',
          inicio_sessao: '2026-12-10T10:00',
          fim_sessao: '2026-12-10T11:00',
        },
      ]),
    });

    expect(validateSync(dto, { whitelist: true })).toHaveLength(0);
    expect(dto.sessoes[0].fk_id_palestrante).toBeUndefined();
  });

  it('converts repeated category form values into validated category IDs', () => {
    const dto = plainToInstance(CreateEventoDto, {
      titulo_evento: 'Evento de teste',
      descricao_evento: 'Descrição',
      fk_id_organizador: '1',
      fk_id_local: '1',
      capacidade_evento: '20',
      sessoes: JSON.stringify([
        {
          titulo_sessao: 'Sessão 1',
          inicio_sessao: '2026-12-10T10:00',
          fim_sessao: '2026-12-10T11:00',
        },
      ]),
      categorias: ['3', '7'],
    });

    expect(validateSync(dto, { whitelist: true })).toHaveLength(0);
    expect(dto.categorias).toEqual([3, 7]);
  });
});
