// Faixas baseadas nos avisos do INMET (amarelo, laranja e vermelho)
export const NIVEIS = ['Sem risco', 'Atenção', 'Perigo', 'Grande perigo'];

export function nivelHora(codigo, rajada, chuva) {
  let nivel = 0;

  if (codigo >= 95) nivel = 1;
  if (codigo === 96 || codigo === 99) nivel = 2;
  if (rajada >= 40 || chuva >= 20) nivel = Math.max(nivel, 1);
  if (rajada >= 61 || chuva >= 30) nivel = Math.max(nivel, 2);
  if (rajada >= 100 || chuva >= 60) nivel = 3;

  return nivel;
}

export function motivo(codigo, rajada, chuva) {
  if (rajada >= 40) return `Rajadas de até ${Math.round(rajada)} km/h`;
  if (chuva >= 20) return `Chuva de ${Math.round(chuva)} mm em 1 hora`;
  if (codigo === 96 || codigo === 99) return 'Tempestade com granizo';
  if (codigo >= 95) return 'Tempestade';
  return '';
}

export function checkRisk(hourly, inicio = 0, horas = 24) {
  const resultado = { nivel: 0, hora: null, motivo: '' };
  if (!hourly || !hourly.time) return resultado;

  const fim = Math.min(hourly.time.length, inicio + horas);

  for (let i = inicio; i < fim; i++) {
    const codigo = hourly.weather_code ? hourly.weather_code[i] || 0 : 0;
    const rajada = hourly.wind_gusts_10m ? hourly.wind_gusts_10m[i] || 0 : 0;
    const chuva = hourly.precipitation ? hourly.precipitation[i] || 0 : 0;
    const nivel = nivelHora(codigo, rajada, chuva);

    if (nivel > resultado.nivel) {
      resultado.nivel = nivel;
      resultado.hora = hourly.time[i];
      resultado.motivo = motivo(codigo, rajada, chuva);
    }
  }

  return resultado;
}

export const DEMO_TEMPORAL = {
  time: ['2026-09-21T18:00', '2026-09-21T19:00', '2026-09-21T20:00'],
  weather_code: [95, 96, 61],
  wind_gusts_10m: [55, 124.9, 40],
  precipitation: [8, 25, 6],
};

export function emAlerta(risco) {
  return !!risco && risco.nivel >= 1;
}

export function chaveAlerta(risco) {
  if (!emAlerta(risco)) return null;
  return `${risco.hora}-${risco.nivel}`;
}
