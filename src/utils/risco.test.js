import { nivelHora, checkRisk, DEMO_TEMPORAL, emAlerta, chaveAlerta } from './risco';

describe('Teste de unidade da função nivelHora', () => {
  test('deve retornar 0 para tempo nublado sem vento forte', () => {
    expect(nivelHora(3, 15, 0)).toBe(0);
  });

  test('deve retornar 1 para tempestade', () => {
    expect(nivelHora(95, 10, 2)).toBe(1);
  });

  test('deve retornar 2 para tempestade com granizo', () => {
    expect(nivelHora(99, 10, 2)).toBe(2);
  });

  test('deve retornar 1 para rajada de 45 km/h', () => {
    expect(nivelHora(3, 45, 0)).toBe(1);
  });

  test('deve retornar 2 para rajada de 70 km/h', () => {
    expect(nivelHora(3, 70, 0)).toBe(2);
  });

  test('rajada de 124,9 km/h do temporal de 21/09/2026 gera grande perigo', () => {
    expect(nivelHora(96, 124.9, 15)).toBe(3);
  });

  test('deve retornar 1 para chuva de 25 mm em 1 hora', () => {
    expect(nivelHora(63, 10, 25)).toBe(1);
  });

  test('deve retornar 2 para chuva de 35 mm em 1 hora', () => {
    expect(nivelHora(65, 10, 35)).toBe(2);
  });

  test('deve retornar 3 para chuva de 65 mm em 1 hora', () => {
    expect(nivelHora(65, 10, 65)).toBe(3);
  });
});

describe('Teste de unidade da função checkRisk', () => {
  const hourly = {
    time: ['2026-09-21T17:00', '2026-09-21T18:00', '2026-09-21T19:00', '2026-09-21T20:00'],
    weather_code: [3, 95, 96, 61],
    wind_gusts_10m: [20, 45, 80, 30],
    precipitation: [0, 5, 12, 3],
  };

  test('deve achar a hora de maior risco', () => {
    const r = checkRisk(hourly, 0, 24);
    expect(r.nivel).toBe(2);
    expect(r.hora).toBe('2026-09-21T19:00');
    expect(r.motivo).toBe('Rajadas de até 80 km/h');
  });

  test('deve olhar só as horas pedidas', () => {
    expect(checkRisk(hourly, 0, 1).nivel).toBe(0);
  });

  test('deve começar a partir do início informado', () => {
    expect(checkRisk(hourly, 3, 24).nivel).toBe(0);
  });

  test('deve funcionar sem dados de vento e chuva', () => {
    const r = checkRisk({ time: hourly.time, weather_code: hourly.weather_code });
    expect(r.nivel).toBe(2);
    expect(r.motivo).toBe('Tempestade com granizo');
  });

  test('deve retornar nível 0 sem dados', () => {
    expect(checkRisk(null).nivel).toBe(0);
  });

  test('os dados de demonstração geram grande perigo às 19h', () => {
    const r = checkRisk(DEMO_TEMPORAL, 0, 24);
    expect(r.nivel).toBe(3);
    expect(r.hora).toBe('2026-09-21T19:00');
    expect(r.motivo).toBe('Rajadas de até 125 km/h');
  });
});

describe('Teste de unidade do estado de alerta', () => {
  test('sem risco não está em alerta', () => {
    expect(emAlerta({ nivel: 0 })).toBe(false);
  });

  test('nível 2 está em alerta', () => {
    expect(emAlerta({ nivel: 2 })).toBe(true);
  });

  test('sem dados não está em alerta', () => {
    expect(emAlerta(null)).toBe(false);
  });

  test('sem alerta a chave é null', () => {
    expect(chaveAlerta({ nivel: 0, hora: null })).toBe(null);
  });

  test('a chave junta hora e nível', () => {
    expect(chaveAlerta({ nivel: 3, hora: '2026-09-21T19:00' })).toBe('2026-09-21T19:00-3');
  });

  test('os dados de demonstração colocam o app em alerta', () => {
    expect(emAlerta(checkRisk(DEMO_TEMPORAL, 0, 24))).toBe(true);
  });
});
