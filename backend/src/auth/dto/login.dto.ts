import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString } from 'class-validator';

// DTO = "formato" dos dados que o front manda no login.
// Os @Is... são regras de validação: se não bater, a API responde 400 com a mensagem.
// @ApiProperty mostra o campo e um exemplo no Swagger.
export class LoginDto {
  @IsEmail({}, { message: 'Digite um email válido.' })
  @ApiProperty({ example: 'ana@exemplo.com' })
  email: string;

  @IsString()
  @ApiProperty({ example: 'senha12345' })
  senha: string;
}
