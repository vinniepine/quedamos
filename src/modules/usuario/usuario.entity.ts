import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  BaseEntity
} from 'typeorm';

export enum TipoUsuario {
  USUARIO = 'USUARIO',
  ORGANIZADOR = 'ORGANIZADOR',
  ADMINISTRADOR = 'ADMINISTRADOR'
}

@Entity('usuario')
export class Usuario extends BaseEntity {

  @PrimaryGeneratedColumn({
    name: 'pk_id_usuario',
    type: 'int'
  })
  pk_id_usuario!: number;


  @Column({
    name: 'nome_usuario',
    type: 'varchar',
    length: 255
  })
  nome_usuario!: string;


  @Column({
    name: 'email_usuario',
    type: 'varchar',
    length: 255,
    unique: true
  })
  email_usuario!: string;


  @Column({
    name: 'senha_usuario',
    type: 'varchar',
    length: 255
  })
  senha_usuario!: string;


  @Column({
    name: 'tipo_usuario',
    type: 'enum',
    enum: TipoUsuario,
    default: TipoUsuario.USUARIO
  })
  tipo_usuario!: TipoUsuario;


  @Column({
    name: 'telefone_usuario',
    type: 'varchar',
    length: 255,
    nullable: true
  })
  telefone_usuario?: string;


  @Column({
    name: 'data_cadastro_usuario',
    type: 'datetime',
    default: () => 'CURRENT_TIMESTAMP'
  })
  data_cadastro_usuario!: Date;
}