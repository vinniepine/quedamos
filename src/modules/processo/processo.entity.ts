import {BaseEntity, Column, CreateDateColumn, Entity, PrimaryGeneratedColumn} from "typeorm";

@Entity('processo')
export class Processo extends BaseEntity {
    @PrimaryGeneratedColumn()
    id!: number;
    @Column({type: 'varchar', length: 100})
    numero!: string;
    @Column({type: 'varchar', length: 200})
    interessado!: string;
    @Column({type: 'varchar', length: 200})
    assunto!: string;
    @Column({type: 'text'})
    descricao!: string;
    @Column({type: 'varchar', length: 100})
    situacao!: string;    
    @CreateDateColumn()
    criadoEm!: Date;
    @CreateDateColumn()
    atualizadoEm!: Date;
}