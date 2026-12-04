import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { Evento } from '../evento/evento.entity';

@Entity('inscricao')
@Unique('uq_inscricao_evento_cpf', ['idEvento', 'cpfInscrito'])
@Unique('uq_inscricao_id_evento', ['id', 'idEvento'])
export class Inscricao {
  @PrimaryGeneratedColumn({ name: 'pk_id_inscricao', type: 'int' })
  id!: number;

  @Column({ name: 'fk_id_evento', type: 'int' })
  idEvento!: number;

  @Column({ name: 'nome_inscrito', type: 'varchar', length: 255 })
  nomeInscrito!: string;

  @Column({
    name: 'telefone_inscrito',
    type: 'varchar',
    length: 20,
    nullable: true,
  })
  telefoneInscrito!: string | null;

  @Column({
    name: 'email_inscrito',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  emailInscrito!: string | null;

  @Column({
    name: 'cpf_inscrito',
    type: 'varchar',
    length: 11,
    nullable: true,
  })
  cpfInscrito!: string | null;

  @CreateDateColumn({ name: 'data_inscricao', type: 'datetime' })
  dataInscricao!: Date;

  @ManyToOne(() => Evento, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'fk_id_evento', referencedColumnName: 'id' })
  evento!: Evento;
}
