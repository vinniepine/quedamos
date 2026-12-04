import { Injectable } from '@nestjs/common';
import { Processo } from './processo.entity';
import { CreateProcessoDto } from './dtos/create-processo.dto';

@Injectable()
export class ProcessoService {
    async findAll(): Promise<Processo[]> {
        let processos = await Processo.find();
        return processos;
    }

    async create (dados: CreateProcessoDto): Promise<Processo> {
        const { data, ...dadosProcesso } = dados;
        const processo = Processo.create({
            ...dadosProcesso,
            criadoEm: data,
            situacao: 'Aberta'
        });
        return processo.save();
    }

    async findOne(_id: number): Promise<Processo | null> {
       return Processo.findOne({
       where : { id: _id}   
    })};
    async update (id:number, dados: CreateProcessoDto): Promise<Processo | null> {
        const processo = await Processo.findOne({ where: { id } }   );
        if (!processo) return null;
        Object.assign(processo, {...dados});
        return processo.save();
    }
    async remove(id:number): Promise<boolean> {
        const processo = await this.findOne(id);
        if (!processo) return false;
        await processo.remove();
        return true;
    }
}
