import {
    BaseEntity,
    Column,
    Entity,
    PrimaryGeneratedColumn,
    ManyToMany,
    ManyToOne,
    JoinColumn,
    JoinTable,
    OneToMany
} from "typeorm";

import { Usuario } from "../usuario/usuario.entity";
import { Local } from "../local/local.entity";
import { Sessao } from "../sessao/sessao.entity";
import { Categoria } from "../categoria/categoria.entity";


@Entity('evento')
export class Evento extends BaseEntity {

    @PrimaryGeneratedColumn({
        name: 'pk_id_evento'
    })
    id!: number;

    @Column({
        name: 'fk_id_organizador',
        type: 'int'
    })
    idOrganizador!: number;

    @Column({
        name: 'fk_id_local',
        type: 'int'
    })
    idLocal!: number;

    @Column({
        name: 'titulo_evento',
        type: 'varchar',
        length: 255
    })
    titulo!: string;

    @Column({
        name: 'descricao_evento',
        type: 'text',
        nullable: true
    })
    descricao!: string | null;

    @Column({
        name: 'capacidade_evento',
        type: 'int'
    })
    capacidade!: number;

    @ManyToOne(() => Usuario)
    @JoinColumn({
        name: 'fk_id_organizador',
        referencedColumnName: 'pk_id_usuario'
    })
    organizador!: Usuario;

    @ManyToOne(() => Local)
    @JoinColumn({
        name: 'fk_id_local',
        referencedColumnName: 'pk_id_local'
    })
    local!: Local;

    @OneToMany(() => Sessao, (sessao) => sessao.evento)
    sessoes!: Sessao[];

    @ManyToMany(() => Categoria, (categoria) => categoria.eventos)
    @JoinTable({
        name: 'evento_categoria',
        joinColumn: {
            name: 'fk_id_evento',
            referencedColumnName: 'id',
        },
        inverseJoinColumn: {
            name: 'fk_id_categoria',
            referencedColumnName: 'pk_id_categoria',
        },
    })
    categorias!: Categoria[];
}