import { plainToInstance, Transform, Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateNested,
  ArrayUnique,
} from 'class-validator';
import { CreateSessaoDto } from './create-sessao.dto';

function parseSessoes(value: unknown): unknown {
  if (typeof value !== 'string') {
    return Array.isArray(value)
      ? value.map((sessao) => plainToInstance(CreateSessaoDto, sessao))
      : value;
  }

  try {
    const sessoes: unknown = JSON.parse(value);
    return Array.isArray(sessoes)
      ? sessoes.map((sessao) => plainToInstance(CreateSessaoDto, sessao))
      : sessoes;
  } catch {
    return value;
  }
}

function parseCategorias(value: unknown): number[] {
  if (value === undefined) {
    return [];
  }

  const ids = Array.isArray(value) ? value : [value];
  return ids.map((id) => Number(id));
}

export class CreateEventoDto {
  @IsString()
  @IsNotEmpty({ message: 'O título do evento é obrigatório.' })
  @MaxLength(255)
  titulo_evento!: string;

  @IsString()
  @IsNotEmpty({ message: 'A descrição do evento é obrigatória.' })
  descricao_evento!: string;

  @Type(() => Number)
  @IsInt({ message: 'Selecione um organizador válido.' })
  @Min(1)
  fk_id_organizador!: number;

  @Type(() => Number)
  @IsInt({ message: 'Selecione um local válido.' })
  @Min(1)
  fk_id_local!: number;

  @Type(() => Number)
  @IsInt({ message: 'A capacidade deve ser um número inteiro.' })
  @Min(1)
  @Max(2147483647)
  capacidade_evento!: number;

  @Transform(({ value }) => parseSessoes(value))
  @IsArray({ message: 'A lista de sessões informada é inválida.' })
  @ArrayMinSize(1, { message: 'Adicione pelo menos uma sessão ao evento.' })
  @ValidateNested({ each: true })
  sessoes!: CreateSessaoDto[];

  @IsOptional()
  @Transform(({ value }) => parseCategorias(value))
  @IsArray({ message: 'A lista de categorias informada é inválida.' })
  @ArrayUnique({ message: 'Não repita categorias no mesmo evento.' })
  @IsInt({ each: true, message: 'Selecione categorias válidas.' })
  @Min(1, { each: true, message: 'Selecione categorias válidas.' })
  categorias?: number[];
}
