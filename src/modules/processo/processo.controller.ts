import { Controller, Get, Post, Redirect, Render, Body, Param } from '@nestjs/common';
import { Processo} from './processo.entity'
import { ProcessoService } from './processo.service';
import { CreateProcessoDto } from './dtos/create-processo.dto';
import { ValidationView } from 'nest-validation-view';
import { helpers } from './processo.view.helpers';
@Controller('processos')
export class ProcessoController{
    constructor (private readonly processoService: ProcessoService) {}
    @Get()
    @Render('processo/index.ejs')
    async getAll(): Promise<object>{
        let processos = await this.processoService.findAll();
        return {
            titulo: 'Consulta de Processos',
            listaProcessos: processos,
        };
    }

    @Get("novo")
    @Render('processo/formulario.ejs')
    async showForm(): Promise<object> {
        return {
            titulo: 'Cadastro de Processo'
        };
    }

    @Post("novo")
    @Redirect('/processos')
    @ValidationView('processo/formulario.ejs', ({request, errors}) => {
        console.log(request.body);
        console.log("================================")
        console.log(errors);
        
        return {
            ...request.body,
            titulo: 'Cadastro de Processo',
            errors: errors
        };
    })
    async formularioNovoSalvar(@Body() dados: CreateProcessoDto): Promise<void> {
        await this.processoService.create(dados);
    }

    @Get(":id/atualizacao")
    @Render('processo/formulario.ejs')
    async formularioAtualizacao(@Param('id') id: number): Promise<object> {
        const processo = await this.processoService.findOne(id);
        if (!processo) {
            throw new Error('Processo não encontrado');
        }
        return { processo, titulo: 'Atualização de Processo'
        };
    }

    @Post(":id/atualizacao")
    @Redirect('/processos')
    @ValidationView('processo/formulario.ejs', ({request, errors}) => {
        const {params, body} = request;
        return { 
            processo: { id: params.id, ...body },
            titulo: 'Atualização de Processo',
            errors: errors
            };
    })
    async formularioAtualizacaoSalvar(@Param('id') id: number, @Body() dados: CreateProcessoDto): Promise<void> {
       await this.processoService.update(id, dados);
    }

    @Get(":id/exclusao")
    @Render('processo/exclusao')
    async confirmarExclusao(@Param('id') id: number): Promise<object> {
        const processo = await this.processoService.findOne(id);
        if (!processo) {
            throw new Error('Processo não encontrado');
        }
        return { processo, titulo: 'Confirmação de Exclusão de Processo' };
    }

    @Post(":id/exclusao")
    @Redirect('/processos')
    async excluirProcesso(@Param('id') id: number): Promise<void> {
        await this.processoService.remove(id);
    }
}