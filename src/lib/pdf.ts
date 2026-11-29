export const TAMANHO_MAXIMO = 20 * 1024 * 1024; // 20 MB

export const tamanhoLegivel = (bytes: number) =>
  bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(0)} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

/** Valida o arquivo antes de enviar: só PDF e até 20 MB. Devolve a mensagem de erro, se houver. */
export function validarPdf(arquivo: File): string | null {
  const ehPdf = arquivo.type === 'application/pdf' || arquivo.name.toLowerCase().endsWith('.pdf');
  if (!ehPdf) return 'Envie um arquivo PDF.';
  if (arquivo.size > TAMANHO_MAXIMO) return `O arquivo tem ${tamanhoLegivel(arquivo.size)}; o limite é 20 MB.`;
  return null;
}
