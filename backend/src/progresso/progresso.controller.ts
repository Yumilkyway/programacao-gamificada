import { Controller, Get, UseGuards } from '@nestjs/common';
import { AuthGuard, type UsuarioLogado } from '../auth/auth.guard.js';
import { UsuarioAtual } from '../auth/usuario-atual.decorator.js';
import { ProgressoService } from './progresso.service.js';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

// Controller do painel do estudante (RF07): GET /progresso, só com login.
@ApiTags('Progresso') // nome do grupo no Swagger (/docs)
@ApiBearerAuth()
@Controller('progresso')
@UseGuards(AuthGuard)
export class ProgressoController {
  constructor(private readonly progresso: ProgressoService) {}

  @ApiOperation({
    summary: 'Dados do painel: XP, nível, missões e próxima missão',
  })
  @Get()
  resumo(@UsuarioAtual() u: UsuarioLogado) {
    return this.progresso.resumo(u.usuarioID);
  }
}
