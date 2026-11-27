import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';
import { GamificacaoService } from '../gamificacao/gamificacao.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CadastroDto } from './dto/cadastro.dto.js';
import { LoginDto } from './dto/login.dto.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly gamificacao: GamificacaoService,
  ) {}

  // RF01 + RNF11: cria a conta guardando só o HASH da senha (Argon2), nunca a senha.
  async cadastrar(dto: CadastroDto) {
    const email = dto.email.trim().toLowerCase();
    const existe = await this.prisma.usuario.findUnique({ where: { email } });
    if (existe) throw new ConflictException('Este email já está cadastrado.');

    const usuario = await this.prisma.usuario.create({
      data: {
        nome: dto.nome.trim(),
        email,
        senhaHash: await argon2.hash(dto.senha),
        aceiteTermos: new Date(), // guarda QUANDO a pessoa aceitou o aviso (prova para a LGPD)
      },
    });
    return this.respostaComToken(usuario);
  }

  async login(dto: LoginDto) {
    const usuario = await this.prisma.usuario.findUnique({
      where: { email: dto.email.trim().toLowerCase() },
    });
    // Mesma mensagem para email ou senha errados, para não revelar quais emails existem.
    if (!usuario || !(await argon2.verify(usuario.senhaHash, dto.senha))) {
      throw new UnauthorizedException('Email ou senha incorretos.');
    }
    return this.respostaComToken(usuario);
  }

  async perfil(usuarioID: number) {
    const usuario = await this.prisma.usuario.findUnique({
      where: { usuarioID },
    });
    if (!usuario) throw new NotFoundException('Usuário não encontrado.');
    return this.dadosPublicos(usuario);
  }

  // LGPD (RNF10): a pessoa pode apagar a conta e todos os seus dados.
  async apagarConta(usuarioID: number) {
    await this.prisma.$transaction([
      this.prisma.submissao.deleteMany({ where: { usuarioID } }),
      this.prisma.exercicioConcluido.deleteMany({ where: { usuarioID } }),
      this.prisma.usuario.delete({ where: { usuarioID } }),
    ]);
    return { mensagem: 'Sua conta e seus dados foram apagados.' };
  }

  private async respostaComToken(usuario: {
    usuarioID: number;
    nome: string;
    email: string;
    xpTotal: number;
  }) {
    const token = await this.jwt.signAsync({ sub: usuario.usuarioID });
    return { token, usuario: this.dadosPublicos(usuario) };
  }

  // Nunca devolve o senhaHash para o front.
  private dadosPublicos(usuario: {
    usuarioID: number;
    nome: string;
    email: string;
    xpTotal: number;
  }) {
    return {
      usuarioID: usuario.usuarioID,
      nome: usuario.nome,
      email: usuario.email,
      ...this.gamificacao.resumoNivel(usuario.xpTotal),
    };
  }
}
