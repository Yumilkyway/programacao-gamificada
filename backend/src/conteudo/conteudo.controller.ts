import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard, type UsuarioLogado } from '../auth/auth.guard.js';
import { UsuarioAtual } from '../auth/usuario-atual.decorator.js';
import { ConteudoService } from './conteudo.service.js';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

// Controller do conteúdo: recebe as requisições e passa para o ConteudoService.
// O id do usuário logado é usado para calcular o status de cada missão (bloqueada, disponível, concluída).
@ApiTags('Conteúdo') // nome do grupo no Swagger (/docs)
// @ApiBearerAuth: avisa o Swagger que estas rotas precisam do token
@ApiBearerAuth()
@Controller()
@UseGuards(AuthGuard) // todas as rotas daqui precisam de login
export class ConteudoController {
  constructor(private readonly conteudo: ConteudoService) {}

  // GET /trilhas: tela de trilhas/mapa
  @ApiOperation({ summary: 'Trilhas com as missões e o status de cada uma' })
  @Get('trilhas')
  listarTrilhas(@UsuarioAtual() u: UsuarioLogado) {
    return this.conteudo.listarTrilhas(u.usuarioID);
  }

  // GET /trilhas/:id. ParseIntPipe transforma o :id da URL (texto) em número e dá 400 se não for número.
  @ApiOperation({ summary: 'Uma trilha com a teoria e as missões' })
  @Get('trilhas/:id')
  buscarTrilha(
    @UsuarioAtual() u: UsuarioLogado,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.conteudo.buscarTrilha(u.usuarioID, id);
  }

  // GET /missoes/:id: lista de exercícios. Dá 403 se a pessoa ainda não liberou a missão (RF09).
  @ApiOperation({ summary: 'Missão com os exercícios (403 se bloqueada)' })
  @Get('missoes/:id')
  buscarMissao(
    @UsuarioAtual() u: UsuarioLogado,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.conteudo.buscarMissao(u.usuarioID, id);
  }

  // GET /exercicios/:id: tela do editor. Os casos de teste ocultos não são enviados.
  @ApiOperation({ summary: 'Enunciado e exemplos do exercício' })
  @Get('exercicios/:id')
  buscarExercicio(
    @UsuarioAtual() u: UsuarioLogado,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.conteudo.buscarExercicio(u.usuarioID, id);
  }
}
