import { Transform } from 'class-transformer';
import {
  IsEmail,
  ArrayUnique,
  IsArray,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  Min,
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
} from 'class-validator';

function cpfValido(cpf: string): boolean {
  if (!/^\d{11}$/.test(cpf) || /^(\d)\1{10}$/.test(cpf)) {
    return false;
  }

  const calcularDigito = (base: string, pesoInicial: number): number => {
    const soma = [...base].reduce(
      (total, digito, indice) =>
        total + Number(digito) * (pesoInicial - indice),
      0,
    );
    const resto = (soma * 10) % 11;
    return resto === 10 ? 0 : resto;
  };

  const primeiroDigito = calcularDigito(cpf.slice(0, 9), 10);
  const segundoDigito = calcularDigito(cpf.slice(0, 10), 11);

  return (
    primeiroDigito === Number(cpf[9]) &&
    segundoDigito === Number(cpf[10])
  );
}

function IsCpf(validationOptions?: ValidationOptions) {
  return (objeto: object, propriedade: string) => {
    registerDecorator({
      name: 'isCpf',
      target: objeto.constructor,
      propertyName: propriedade,
      options: validationOptions,
      validator: {
        validate(valor: unknown): boolean {
          return typeof valor === 'string' && cpfValido(valor);
        },
        defaultMessage(args: ValidationArguments): string {
          return `${args.property} deve ser um CPF válido.`;
        },
      },
    });
  };
}

export class CreateInscricaoDto {
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      try {
        value = JSON.parse(value);
      } catch {
        return value;
      }
    }

    return Array.isArray(value) ? value.map(Number) : value;
  })
  @IsOptional()
  @IsArray({ message: 'A seleção de sessões é inválida.' })
  @ArrayUnique({ message: 'Uma sessão foi selecionada mais de uma vez.' })
  @IsInt({ each: true, message: 'Selecione sessões válidas.' })
  @Min(1, { each: true, message: 'Selecione sessões válidas.' })
  ids_sessoes?: number[];

  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsNotEmpty({ message: 'Informe o nome da pessoa inscrita.' })
  @MaxLength(255)
  nome_inscrito!: string;

  @Transform(({ value }) =>
    typeof value === 'string' ? value.replace(/\D/g, '') : value,
  )
  @IsString()
  @IsNotEmpty({ message: 'Informe o telefone da pessoa inscrita.' })
  @Matches(/^\d{10,13}$/, {
    message: 'Informe um telefone válido com DDD.',
  })
  telefone_inscrito!: string;

  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsEmail({}, { message: 'Informe um e-mail válido.' })
  @MaxLength(255)
  email_inscrito!: string;

  @Transform(({ value }) =>
    typeof value === 'string' ? value.replace(/\D/g, '') : value,
  )
  @IsString()
  @IsNotEmpty({ message: 'Informe o CPF da pessoa inscrita.' })
  @IsCpf({ message: 'Informe um CPF válido.' })
  cpf_inscrito!: string;
}
