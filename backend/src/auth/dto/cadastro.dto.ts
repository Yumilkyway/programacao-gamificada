import { ApiProperty } from '@nestjs/swagger';
import {
  Equals,
  IsBoolean,
  IsEmail,
  IsString,
  Length,
  MinLength,
} from 'class-validator';

// Dados que o front manda no cadastro (RF01).
// LGPD (T1.8, RNF10): pedimos só nome, email e senha. Nada de CPF, telefone ou data de nascimento.
export class CadastroDto {
  @IsString()
  @Length(2, 100, { message: 'O nome deve ter entre 2 e 100 letras.' })
  @ApiProperty({ example: 'Ana Souza' })
  nome: string;

  @IsEmail({}, { message: 'Digite um email válido.' })
  @ApiProperty({ example: 'ana@exemplo.com' })
  email: string;

  @IsString()
  @MinLength(8, { message: 'A senha deve ter pelo menos 8 caracteres.' })
  @ApiProperty({ example: 'senha12345', minLength: 8 })
  senha: string;

  // O checkbox "Li e aceito o aviso de uso" precisa estar marcado.
  @IsBoolean()
  @Equals(true, {
    message: 'É preciso aceitar o aviso de uso para criar a conta.',
  })
  @ApiProperty({ example: true })
  aceiteTermos: boolean;
}
