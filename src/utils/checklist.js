export function progresso(itens, marcados) {
  if (!itens || itens.length === 0) return 0;

  let feitos = 0;
  for (const item of itens) {
    if (marcados[item.id]) feitos++;
  }

  return Math.round((feitos / itens.length) * 100);
}
