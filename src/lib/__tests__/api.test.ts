import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError, tccsApi, type TccDados } from '../api';

const dados: TccDados = {
  titulo: 'T', resumo: 'R', palavras_chave: 'a, b', tipo: 'ARTIGO', idioma: 'PT', aluno: 1, orientador: 2,
  coorientador: null, presidente: 2, primeiro_membro: 3, segundo_membro: 4, semestre_letivo_defesa: null, status: '0',
};

function respostaFalsa(status: number, corpo: unknown) {
  return vi.fn().mockResolvedValue({ ok: status < 400, status, json: () => Promise.resolve(corpo) });
}

afterEach(() => vi.unstubAllGlobals());

describe('tccsApi', () => {
  it('envia o cadastro como multipart com o PDF e campos nulos vazios', async () => {
    const fetchFalso = respostaFalsa(201, { id: 9 });
    vi.stubGlobal('fetch', fetchFalso);
    const pdf = new File(['%PDF'], 'tcc.pdf', { type: 'application/pdf' });
    await tccsApi.criar(dados, pdf);

    const [url, init] = fetchFalso.mock.calls[0];
    expect(url).toMatch(/\/tccs\/$/);
    expect(init.method).toBe('POST');
    const form = init.body as FormData;
    expect(form).toBeInstanceOf(FormData);
    expect(form.get('titulo')).toBe('T');
    expect(form.get('coorientador')).toBe('');
    expect((form.get('arquivo') as File).name).toBe('tcc.pdf');
    expect(init.headers).toBeUndefined(); // o navegador define o boundary do multipart
  });

  it('altera o status com PATCH em JSON', async () => {
    const fetchFalso = respostaFalsa(200, { id: 3, status: '2' });
    vi.stubGlobal('fetch', fetchFalso);
    await tccsApi.alterarStatus(3, '2');
    const [url, init] = fetchFalso.mock.calls[0];
    expect(url).toMatch(/\/tccs\/3\/$/);
    expect(init.method).toBe('PATCH');
    expect(JSON.parse(init.body)).toEqual({ status: '2' });
  });

  it('usa ?search= na listagem', async () => {
    const fetchFalso = respostaFalsa(200, []);
    vi.stubGlobal('fetch', fetchFalso);
    await tccsApi.listar('  redes neurais ');
    expect(fetchFalso.mock.calls[0][0]).toMatch(/\/tccs\/\?search=redes%20neurais$/);
  });

  it('transforma o erro de validação do DRF em ApiError com os campos', async () => {
    vi.stubGlobal('fetch', respostaFalsa(400, { titulo: ['Este campo é obrigatório.'] }));
    const erro = await tccsApi.criar(dados).catch((e) => e);
    expect(erro).toBeInstanceOf(ApiError);
    expect(erro.status).toBe(400);
    expect(erro.campos.titulo).toEqual(['Este campo é obrigatório.']);
  });

  it('explica quando o backend está fora do ar', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
    const erro = await tccsApi.estatisticas().catch((e) => e);
    expect(erro).toBeInstanceOf(ApiError);
    expect(erro.message).toMatch(/backend está rodando/);
  });
});
