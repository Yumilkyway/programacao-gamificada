import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard, type UsuarioLogado } from '../auth/auth.guard.js';
import { UsuarioAtual } from '../auth/usuario-atual.decorator.js';
import { SubmissaoDto } from './dto/submissao.dto.js';
import { SubmissoesService } from './submissoes.service.js';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

// Controller do envio de código. Todas as rotas começam com /exercicios/:id/submissoes
// e precisam de login (@UseGuards(AuthGuard)).
@ApiTags('Submissões') // nome do grupo no Swagger (/docs)
@ApiBearerAuth()
@Controller('exercicios/:id/submissoes')
@UseGuards(AuthGuard)
export class SubmissoesController {
  constructor(private readonly submissoes: SubmissoesService) {}

  // POST: envia o código. O SubmissoesService coloca na fila, espera a correção e devolve resultado + XP.
  @ApiOperation({
    summary: 'Enviar código para correção (fila BullMQ + Judge0)',
  })
  @Post()
  enviar(
    @UsuarioAtual() u: UsuarioLogado,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: SubmissaoDto,
  ) {
    return this.submissoes.enviar(u.usuarioID, id, dto.codigo);
  }

  // GET: histórico das tentativas da pessoa neste exercício
  @ApiOperation({ summary: 'Últimas 20 tentativas neste exercício' })
  @Get()
  historico(
    @UsuarioAtual() u: UsuarioLogado,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.submissoes.historico(u.usuarioID, id);
  }
}
