import { Column, Entity, ManyToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Evento } from '../evento/evento.entity';

@Entity('categoria')
export class Categoria {
 @PrimaryGeneratedColumn({
    name: 'pk_id_categoria',
    type: 'int'
  })
 pk_id_categoria!: number;

@Column({
    name: 'nome_categoria',
    type: 'varchar',
    length: 255,
    nullable: false
  })
  nome_categoria!: string;

  @Column({
    name: 'descricao_categoria',
    type: 'varchar',
    length: 255,
    nullable: true
  })
  descricao_categoria?: string;

  @ManyToMany(() => Evento, (evento) => evento.categorias)
  eventos!: Evento[];
}