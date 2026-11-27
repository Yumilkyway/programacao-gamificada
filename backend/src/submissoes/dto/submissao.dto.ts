import { ApiProperty } from '@nestjs/swagger';
import { IsString, MaxLength, MinLength } from 'class-validator';

// DTO do envio de código: o front manda só { codigo }.
// O limite de 10.000 caracteres evita envios gigantes que travariam o corretor.
export class SubmissaoDto {
  @IsString()
  @MinLength(1, { message: 'Escreva algum código antes de enviar.' })
  @MaxLength(10000, { message: 'O código está grande demais.' })
  @ApiProperty({ example: 'nome = input()\nprint(f"Olá, {nome}!")' })
  codigo: string;
}
