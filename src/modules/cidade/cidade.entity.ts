import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn
} from 'typeorm';

import { Estado } from '../estado/estado.entity';

@Entity('cidade')
export class Cidade {

  @PrimaryGeneratedColumn({
    name: 'pk_id_cidade',
    type: 'int'
  })
  pk_id_cidade!: number;


  @Column({
    name: 'fk_id_estado',
    type: 'int'
  })
  fk_id_estado!: number;


  @Column({
    name: 'nome_cidade',
    type: 'varchar',
    length: 255
  })
  nome_cidade!: string;


  @ManyToOne(
    () => Estado,
    {
      nullable: false
    }
  )
  @JoinColumn({
    name: 'fk_id_estado',
    referencedColumnName: 'pk_id_estado'
  })
  estado!: Estado;
}