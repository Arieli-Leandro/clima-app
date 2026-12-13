import { writeFileSync, mkdirSync } from 'node:fs';
import { nivelHora, NIVEIS } from '../src/utils/risco.js';

const lat = -23.5508;
const lon = -51.4608;
const dia = '2026-09-21';
const vars = ['weather_code', 'wind_gusts_10m', 'precipitation'];

const campos = [];
for (const v of vars) {
  campos.push(v, `${v}_previous_day1`, `${v}_previous_day2`);
}

const url =
  `https://previous-runs-api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
  `&start_date=${dia}&end_date=${dia}&hourly=${campos.join(',')}&timezone=America%2FSao_Paulo`;

const res = await fetch(url);
if (!res.ok) {
  console.log('Erro ao buscar dados:', res.status, await res.text());
  process.exit(1);
}
const h = (await res.json()).hourly;

const linhas = ['hora,antecedencia,codigo,rajada_kmh,chuva_mm,nivel'];
const resumo = {};

for (const [nome, sufixo] of [['mesmo dia', ''], ['1 dia antes', '_previous_day1'], ['2 dias antes', '_previous_day2']]) {
  let pior = { nivel: 0, hora: '-', rajada: 0 };
  h.time.forEach((t, i) => {
    const codigo = h[`weather_code${sufixo}`][i] ?? 0;
    const rajada = h[`wind_gusts_10m${sufixo}`][i] ?? 0;
    const chuva = h[`precipitation${sufixo}`][i] ?? 0;
    const nivel = nivelHora(codigo, rajada, chuva);
    linhas.push(`${t},${nome},${codigo},${rajada},${chuva},${nivel}`);
    if (nivel > pior.nivel || (nivel === pior.nivel && rajada > pior.rajada)) {
      pior = { nivel, hora: t.slice(11, 16), rajada };
    }
  });
  resumo[nome] = pior;
}

mkdirSync('resultados', { recursive: true });
writeFileSync('resultados/temporal-21-09-2026.csv', linhas.join('\n'));

console.log('Temporal de Apucarana, 21/09/2026 (rajada real: 124,9 km/h às 19h15)\n');
for (const [nome, p] of Object.entries(resumo)) {
  console.log(`${nome.padEnd(13)} -> ${NIVEIS[p.nivel].padEnd(13)} maior rajada prevista ${Math.round(p.rajada)} km/h às ${p.hora}`);
}
console.log('\nDados salvos em resultados/temporal-21-09-2026.csv');
