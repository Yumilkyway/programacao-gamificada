import {
  classificarCaso,
  mensagemAmigavel,
  normalizarSaida,
  resultadoGeral,
} from './correcao.js';

describe('correção', () => {
  it('ignora \\r e espaços no final', () => {
    expect(normalizarSaida('Olá  \r\nmundo\n\n')).toBe('Olá\nmundo');
  });

  it('aceita quando a saída é igual', () => {
    expect(
      classificarCaso({ statusId: 3, stdout: '5\n', stderr: '' }, '5'),
    ).toBe('aceito');
  });

  it('marca resposta incorreta', () => {
    expect(
      classificarCaso({ statusId: 3, stdout: '6\n', stderr: '' }, '5'),
    ).toBe('resposta_incorreta');
  });

  it('reconhece erro de sintaxe do Python', () => {
    const stderr =
      '  File "script.py", line 2\n    print("oi"\nSyntaxError: unexpected EOF';
    expect(classificarCaso({ statusId: 11, stdout: '', stderr }, '5')).toBe(
      'erro_sintaxe',
    );
    expect(mensagemAmigavel('erro_sintaxe', 0, 1, stderr)).toContain('linha 2');
  });

  it('reconhece erro de execução e tempo excedido', () => {
    expect(
      classificarCaso(
        { statusId: 11, stdout: '', stderr: 'ValueError: invalid literal' },
        '5',
      ),
    ).toBe('erro_execucao');
    expect(classificarCaso({ statusId: 5, stdout: '', stderr: '' }, '5')).toBe(
      'tempo_excedido',
    );
  });

  it('o resultado geral é o erro mais grave', () => {
    expect(resultadoGeral(['aceito', 'aceito'])).toBe('aceito');
    expect(
      resultadoGeral(['aceito', 'resposta_incorreta', 'tempo_excedido']),
    ).toBe('tempo_excedido');
  });
});
