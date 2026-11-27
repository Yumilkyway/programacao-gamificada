import { calcularNivel, resumoNivel, xpParaNivel } from './nivel.js';

describe('curva de nível', () => {
  it('começa no nível 1 com 0 XP', () => {
    expect(calcularNivel(0)).toBe(1);
  });

  it('sobe de nível exatamente quando atinge o XP necessário', () => {
    expect(xpParaNivel(2)).toBe(50);
    expect(calcularNivel(49)).toBe(1);
    expect(calcularNivel(50)).toBe(2);
    expect(calcularNivel(141)).toBe(3);
  });

  it('cada nível pede mais XP que o anterior (curva progressiva)', () => {
    const custo2 = xpParaNivel(3) - xpParaNivel(2);
    const custo5 = xpParaNivel(6) - xpParaNivel(5);
    expect(custo5).toBeGreaterThan(custo2);
  });

  it('aceita parâmetros diferentes', () => {
    expect(calcularNivel(100, { base: 100, expoente: 1 })).toBe(2);
  });

  it('calcula a porcentagem da barra de XP', () => {
    expect(resumoNivel(75)).toMatchObject({
      nivel: 2,
      xpInicioNivel: 50,
      xpProximoNivel: 141,
      porcentagemNivel: 27,
    });
  });
});
