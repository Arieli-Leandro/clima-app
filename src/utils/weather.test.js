import { describeWeather } from './weather';

describe('Teste de unidade da função describeWeather', () => {
  test('deve retornar Céu limpo para o código 0', () => {
    expect(describeWeather(0).label).toBe('Céu limpo');
  });

  test('deve retornar Nublado para o código 3', () => {
    expect(describeWeather(3).label).toBe('Nublado');
  });

  test('deve retornar Chuva para o código 63', () => {
    expect(describeWeather(63).label).toBe('Chuva');
  });

  test('deve retornar Tempestade com ícone para o código 96', () => {
    expect(describeWeather(96)).toEqual({ label: 'Tempestade', icon: 'thunderstorm' });
  });

  test('deve retornar Indefinido para código desconhecido', () => {
    expect(describeWeather(4).label).toBe('Indefinido');
  });
});
