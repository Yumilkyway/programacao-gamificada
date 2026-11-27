import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';

@ApiTags('Status')
@Controller()
export class AppController {
  // Rota só para conferir se a API está no ar.
  @ApiOperation({ summary: 'Confere se a API está no ar' })
  @Get()
  status() {
    return { status: 'ok', nome: 'API do aplicativo gamificado' };
  }
}
