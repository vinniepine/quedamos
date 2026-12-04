import { Entity, PrimaryGeneratedColumn, Column } from "typeorm";

@Entity("estado")
export class Estado {
    @PrimaryGeneratedColumn()
    pk_id_estado!: number;
    @Column({
        type: "varchar",
        length: 255
    })
    nome_estado!: string;
    @Column({
        type: "char",
        length: 2,
        unique: true
    })
    sigla_estado!: string;
}