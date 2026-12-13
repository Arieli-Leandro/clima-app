import { cidades } from './index';

describe('Teste dos dados das cidades', () => {
  test.each(Object.values(cidades))('$nome tem os campos obrigatórios', (cidade) => {
    expect(cidade.checklist.length).toBeGreaterThan(0);
    expect(cidade.acoesAlerta.length).toBeGreaterThan(0);
    expect(cidade.contatos.length).toBeGreaterThan(0);
    expect(cidade.alertaSms.numero).toBe('40199');
  });

  test.each(Object.values(cidades))('$nome não repete id no checklist', (cidade) => {
    const ids = cidade.checklist.map((item) => item.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  test.each(Object.values(cidades))('$nome tem os três guias com itens', (cidade) => {
    expect(cidade.guias.length).toBe(3);
    for (const g of cidade.guias) {
      expect(g.titulo).toBeTruthy();
      expect(g.itens.length).toBeGreaterThan(0);
    }
  });

  test.each(Object.values(cidades))('$nome tem dicas de bateria', (cidade) => {
    expect(cidade.bateria.length).toBeGreaterThan(0);
  });

  test.each(Object.values(cidades))('$nome tem 3 ações rápidas com ícone e título', (cidade) => {
    expect(cidade.acoesRapidas.length).toBe(3);
    for (const a of cidade.acoesRapidas) {
      expect(a.icone).toBeTruthy();
      expect(a.titulo).toBeTruthy();
    }
  });

  test.each(Object.values(cidades))('$nome tem curto e ícone em todas as ações do alerta', (cidade) => {
    for (const a of cidade.acoesAlerta) {
      expect(a.curto).toBeTruthy();
      expect(a.icone).toBeTruthy();
    }
  });
});
