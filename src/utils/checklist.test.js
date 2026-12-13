import { progresso } from './checklist';

describe('Teste de unidade da função progresso', () => {
  const itens = [{ id: 'lanterna' }, { id: 'agua' }, { id: 'lona' }, { id: 'vela' }];

  test('deve retornar 0 quando nada foi marcado', () => {
    expect(progresso(itens, {})).toBe(0);
  });

  test('deve retornar 50 com metade marcada', () => {
    expect(progresso(itens, { lanterna: true, agua: true })).toBe(50);
  });

  test('deve ignorar itens desmarcados', () => {
    expect(progresso(itens, { lanterna: true, agua: false })).toBe(25);
  });

  test('deve retornar 100 com tudo marcado', () => {
    expect(progresso(itens, { lanterna: true, agua: true, lona: true, vela: true })).toBe(100);
  });

  test('deve arredondar a porcentagem', () => {
    expect(progresso(itens.slice(0, 3), { lona: true })).toBe(33);
  });

  test('deve retornar 0 para lista vazia', () => {
    expect(progresso([], {})).toBe(0);
  });
});
