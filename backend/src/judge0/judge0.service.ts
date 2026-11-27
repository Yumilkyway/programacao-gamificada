import {
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

// Resultado de UMA execução do código com UMA entrada.
export interface ExecucaoJudge0 {
  statusId: number; // código do Judge0 (3 = rodou sem erro, 5 = tempo excedido, 6 = erro de compilação, 7 a 12 = erro na execução)
  stdout: string; // o que o programa imprimiu
  stderr: string; // mensagem de erro do Python, se houver
}

// Conversa com o Judge0, que roda o código da pessoa num ambiente isolado
// (sem acesso a arquivos nem à internet, com limite de tempo e memória: RNF01, RNF02, RNF03).
// Funciona com o Judge0 instalado (docker) ou com o Judge0 online da RapidAPI.
@Injectable()
export class Judge0Service {
  private readonly logger = new Logger(Judge0Service.name);
  private readonly url: string;
  private readonly chaveRapidApi?: string;
  private readonly linguagemId: number;

  constructor(config: ConfigService) {
    this.url = (
      config.get<string>('JUDGE0_URL') ?? 'http://localhost:2358'
    ).replace(/\/$/, '');
    this.chaveRapidApi = config.get<string>('JUDGE0_RAPIDAPI_KEY') || undefined;
    this.linguagemId = Number(config.get('JUDGE0_LINGUAGEM_ID') ?? 71); // 71 = Python 3 no Judge0 CE
  }

  async executar(codigo: string, entrada: string): Promise<ExecucaoJudge0> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (this.chaveRapidApi) {
      headers['X-RapidAPI-Key'] = this.chaveRapidApi;
      headers['X-RapidAPI-Host'] = new URL(this.url).host;
    }

    let resposta: Response;
    try {
      // wait=true: o Judge0 só responde quando terminar de rodar.
      // base64: evita problemas com acentos e caracteres especiais.
      resposta = await fetch(
        `${this.url}/submissions?base64_encoded=true&wait=true`,
        {
          method: 'POST',
          headers,
          body: JSON.stringify({
            language_id: this.linguagemId,
            source_code: paraBase64(codigo),
            stdin: paraBase64(entrada),
            cpu_time_limit: 2, // segundos de CPU (RNF02)
            wall_time_limit: 5, // segundos no relógio
            memory_limit: 128000, // KB = 128 MB (RNF03)
          }),
          signal: AbortSignal.timeout(20000),
        },
      );
    } catch (erro) {
      this.logger.error(
        `Não consegui falar com o Judge0 em ${this.url}: ${erro}`,
      );
      throw new ServiceUnavailableException(
        'O corretor está fora do ar. Tente de novo em instantes.',
      );
    }

    if (!resposta.ok) {
      this.logger.error(
        `Judge0 respondeu ${resposta.status}: ${await resposta.text()}`,
      );
      throw new ServiceUnavailableException(
        'O corretor está fora do ar. Tente de novo em instantes.',
      );
    }

    const dados = (await resposta.json()) as {
      status?: { id: number };
      stdout?: string | null;
      stderr?: string | null;
      compile_output?: string | null;
    };
    return {
      statusId: dados.status?.id ?? 13,
      stdout: deBase64(dados.stdout),
      stderr: deBase64(dados.stderr) || deBase64(dados.compile_output),
    };
  }
}

function paraBase64(texto: string) {
  return Buffer.from(texto, 'utf8').toString('base64');
}

function deBase64(texto?: string | null) {
  return texto ? Buffer.from(texto, 'base64').toString('utf8') : '';
}
