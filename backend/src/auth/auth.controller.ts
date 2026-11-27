import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard, type UsuarioLogado } from './auth.guard.js';
import { AuthService } from './auth.service.js';
import { CadastroDto } from './dto/cadastro.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { UsuarioAtual } from './usuario-atual.decorator.js';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

// Controller = porta de entrada das requisições HTTP.
// Ele só recebe os dados, chama o service e devolve a resposta. As regras ficam no AuthService.
// Todas as rotas daqui começam com /auth.
@ApiTags('Conta') // nome do grupo no Swagger (/docs)
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  // POST /auth/cadastro  (RF01)
  // @Body() pega o JSON enviado pelo front. O ValidationPipe (main.ts) confere com as regras do CadastroDto.
  @ApiOperation({ summary: 'Criar conta (devolve o token)' })
  @Post('cadastro')
  cadastrar(@Body() dto: CadastroDto) {
    return this.auth.cadastrar(dto);
  }

  // POST /auth/login. @HttpCode(200): login não cria nada, então responde 200 em vez de 201.
  @ApiOperation({ summary: 'Entrar (devolve o token)' })
  @Post('login')
  @HttpCode(200)
  login(@Body() dto: LoginDto) {
    return this.auth.login(dto);
  }

  // GET /auth/eu. @UseGuards(AuthGuard): só entra quem mandar o token.
  // @UsuarioAtual() entrega quem está logado (o id vem de dentro do token).
  @ApiOperation({ summary: 'Dados da pessoa logada' })
  @Get('eu')
  @ApiBearerAuth()
  @UseGuards(AuthGuard)
  perfil(@UsuarioAtual() usuario: UsuarioLogado) {
    return this.auth.perfil(usuario.usuarioID);
  }

  // DELETE /auth/eu: a pessoa apaga a própria conta (LGPD, RNF10)
  @ApiOperation({ summary: 'Apagar a conta e todos os dados (LGPD)' })
  @Delete('eu')
  @ApiBearerAuth()
  @UseGuards(AuthGuard)
  apagarConta(@UsuarioAtual() usuario: UsuarioLogado) {
    return this.auth.apagarConta(usuario.usuarioID);
  }
}
