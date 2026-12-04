import {
  Column,
  Check,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { Evento } from '../evento/evento.entity';
import { Usuario } from '../usuario/usuario.entity';

@Entity('sessao')
@Unique('uq_sessao_evento_id', ['id', 'idEvento'])
@Check('ck_sessao_datas', '`fim_sessao` > `inicio_sessao`')
export class Sessao {
  @PrimaryGeneratedColumn({ name: 'pk_id_sessao', type: 'int' })
  id!: number;

  @Column({ name: 'fk_id_evento', type: 'int' })
  idEvento!: number;

  @Column({ name: 'titulo_sessao', type: 'varchar', length: 255 })
  tituloSessao!: string;

  @Column({ name: 'inicio_sessao', type: 'datetime' })
  inicioSessao!: Date;

  @Column({ name: 'fim_sessao', type: 'datetime' })
  fimSessao!: Date;

  @Column({ name: 'descricao_sessao', type: 'text', nullable: true })
  descricaoSessao!: string | null;

  @Column({ name: 'sala_sessao', type: 'varchar', length: 100, nullable: true })
  salaSessao!: string | null;

  @ManyToOne(() => Usuario, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'fk_id_palestrante', referencedColumnName: 'pk_id_usuario' })
  palestrante!: Usuario | null;

  @ManyToOne(() => Evento, (evento) => evento.sessoes, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'fk_id_evento', referencedColumnName: 'id' })
  evento!: Evento;
}
