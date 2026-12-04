import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn
} from 'typeorm';

import { Cidade } from '../cidade/cidade.entity';

@Entity('local')
export class Local {

  @PrimaryGeneratedColumn({
    name: 'pk_id_local',
    type: 'int'
  })
  pk_id_local!: number;


  @Column({
    name: 'fk_id_cidade_local',
    type: 'int'
  })
  fk_id_cidade_local!: number;


  @Column({
    name: 'nome_local',
    type: 'varchar',
    length: 255
  })
  nome_local!: string;


  @Column({
    name: 'endereco_local',
    type: 'varchar',
    length: 255
  })
  endereco_local!: string;


  @Column({
    name: 'numero_local',
    type: 'varchar',
    length: 255,
    nullable: true
  })
  numero_local!: string | null;


  @Column({
    name: 'bairro_local',
    type: 'varchar',
    length: 255
  })
  bairro_local!: string;


  @ManyToOne(
    () => Cidade,
    {
      nullable: false
    }
  )
  @JoinColumn({
    name: 'fk_id_cidade_local',
    referencedColumnName: 'pk_id_cidade'
  })
  cidade!: Cidade;
}