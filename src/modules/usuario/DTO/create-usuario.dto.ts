import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MinLength
} from 'class-validator';

import { TipoUsuario } from '../usuario.entity';

export class CreateUsuarioDto {

  @IsString()
  @IsNotEmpty()
  nome_usuario!: string;

  @IsEmail()
  @IsNotEmpty()
  email_usuario!: string;

  @IsString()
  @MinLength(6)
  senha_usuario!: string;

  @IsEnum(TipoUsuario)
  @IsOptional()
  tipo_usuario?: TipoUsuario;

  @IsString()
  @IsOptional()
  telefone_usuario?: string;
}