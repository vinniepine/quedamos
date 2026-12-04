import { Transform, Type } from 'class-transformer';
import {
  IsDate,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateSessaoDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  id_sessao?: number;

  @IsOptional()
  @Transform(({ value }) =>
    value === '' || value === null || value === undefined
      ? undefined
      : Number(value),
  )
  @IsInt({ message: 'Selecione um palestrante válido.' })
  @Min(1, { message: 'Selecione um palestrante válido.' })
  fk_id_palestrante?: number;

  @IsString()
  @IsNotEmpty({ message: 'Informe o título de cada sessão.' })
  @MaxLength(255)
  titulo_sessao!: string;

  @Type(() => Date)
  @IsDate({ message: 'Informe uma data de início válida para cada sessão.' })
  inicio_sessao!: Date;

  @Type(() => Date)
  @IsDate({ message: 'Informe uma data de término válida para cada sessão.' })
  fim_sessao!: Date;

  @IsOptional()
  @IsString()
  descricao_sessao?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  sala_sessao?: string;
}
