/** Minúsculas e sem acentos, para a busca ignorar "ç", "ã" etc. */
export const normalizar = (s: string) =>
  s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();

/** Verdadeiro se algum dos campos contém o termo (todas as palavras do termo). */
export function corresponde(termo: string, ...campos: (string | number | null | undefined)[]) {
  const palavras = normalizar(termo).split(/\s+/).filter(Boolean);
  if (!palavras.length) return true;
  const alvo = normalizar(campos.filter((c) => c !== null && c !== undefined).join(' '));
  return palavras.every((p) => alvo.includes(p));
}

/** Nome do arquivo a partir da URL do PDF devolvida pela API. */
export const nomeArquivo = (url: string) => decodeURIComponent(url.split('/').pop() ?? url);

/** Compara dois valores para ordenar tabelas (texto em pt-BR, números como números). */
export function comparar(a: unknown, b: unknown): number {
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  return String(a ?? '').localeCompare(String(b ?? ''), 'pt-BR', { numeric: true, sensitivity: 'base' });
}
