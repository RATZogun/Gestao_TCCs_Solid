import { describe, expect, it } from 'vitest';
import { TAMANHO_MAXIMO, tamanhoLegivel, validarPdf } from '../pdf';

const arquivo = (nome: string, tipo: string, bytes = 10) => {
  const f = new File(['x'], nome, { type: tipo });
  Object.defineProperty(f, 'size', { value: bytes });
  return f;
};

describe('validarPdf', () => {
  it('aceita PDF dentro do limite', () => {
    expect(validarPdf(arquivo('tcc.pdf', 'application/pdf'))).toBeNull();
  });
  it('aceita pela extensão quando o navegador não informa o tipo', () => {
    expect(validarPdf(arquivo('TCC.PDF', ''))).toBeNull();
  });
  it('recusa outros formatos', () => {
    expect(validarPdf(arquivo('tcc.docx', 'application/msword'))).toMatch(/PDF/);
  });
  it('recusa arquivo acima de 20 MB', () => {
    expect(validarPdf(arquivo('grande.pdf', 'application/pdf', TAMANHO_MAXIMO + 1))).toMatch(/limite/);
  });
});

describe('tamanhoLegivel', () => {
  it('mostra KB ou MB', () => {
    expect(tamanhoLegivel(2048)).toBe('2 KB');
    expect(tamanhoLegivel(3 * 1024 * 1024)).toBe('3.0 MB');
  });
});
