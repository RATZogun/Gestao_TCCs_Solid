import { describe, expect, it } from 'vitest';
import { comparar, corresponde, nomeArquivo, normalizar } from '../texto';

describe('normalizar', () => {
  it('remove acentos e deixa minúsculo', () => {
    expect(normalizar('  Gestão Acadêmica ')).toBe('gestao academica');
  });
});

describe('corresponde', () => {
  it('ignora acentos e maiúsculas', () => {
    expect(corresponde('educacao', 'Educação em Ciências')).toBe(true);
  });
  it('exige todas as palavras do termo, em qualquer campo', () => {
    expect(corresponde('maria bsi', 'Maria Clara', 'BSI')).toBe(true);
    expect(corresponde('maria bcc', 'Maria Clara', 'BSI')).toBe(false);
  });
  it('termo vazio corresponde a tudo e campos nulos são ignorados', () => {
    expect(corresponde('', 'x')).toBe(true);
    expect(corresponde('dcc', null, undefined, 'DCC')).toBe(true);
  });
});

describe('nomeArquivo', () => {
  it('extrai e decodifica o nome do PDF da URL da API', () => {
    expect(nomeArquivo('http://127.0.0.1:8000/media/tccs/meu%20tcc.pdf')).toBe('meu tcc.pdf');
  });
});

describe('comparar', () => {
  it('ordena números como números e textos em pt-BR', () => {
    expect([10, 2, 1].sort(comparar)).toEqual([1, 2, 10]);
    expect(['Érica', 'Ana', 'eduardo'].sort(comparar)).toEqual(['Ana', 'eduardo', 'Érica']);
    expect(['2021/2', '2020/1', '2021/1'].sort(comparar)).toEqual(['2020/1', '2021/1', '2021/2']);
  });
});
