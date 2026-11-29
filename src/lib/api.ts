/**
 * Cliente da API REST. Todas as chamadas passam por `requisicao`, que trata
 * os erros do DRF (que vêm como { campo: ["mensagem"] }) e o upload de PDF,
 * enviado como multipart/form-data.
 */
import type {
  Aluno, Curso, Departamento, Estatisticas, Professor, StatusTcc, Tcc, UnidadeAcademica,
} from './types';

export const API_URL = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '')
  ?? 'http://127.0.0.1:8000/api';

/** Erro de uma chamada à API, com as mensagens por campo quando o DRF as devolve. */
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly campos: Record<string, string[]> = {},
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function requisicao<T>(caminho: string, init: RequestInit = {}): Promise<T> {
  let resposta: Response;
  try {
    resposta = await fetch(`${API_URL}${caminho}`, {
      ...init,
      headers: init.body instanceof FormData
        ? init.headers // o navegador define o boundary do multipart
        : { 'Content-Type': 'application/json', ...init.headers },
    });
  } catch {
    throw new ApiError(
      `Não foi possível conectar à API em ${API_URL}. Verifique se o backend está rodando.`, 0);
  }
  if (resposta.status === 204) return undefined as T;
  const corpo = await resposta.json().catch(() => null);
  if (!resposta.ok) {
    const campos: Record<string, string[]> = {};
    if (corpo && typeof corpo === 'object') {
      for (const [campo, msgs] of Object.entries(corpo)) {
        campos[campo] = Array.isArray(msgs) ? msgs.map(String) : [String(msgs)];
      }
    }
    const resumo = campos.detail?.[0] ?? campos.non_field_errors?.[0]
      ?? (Object.keys(campos).length ? 'Verifique os campos destacados.' : `Erro ${resposta.status}`);
    throw new ApiError(resumo, resposta.status, campos);
  }
  return corpo as T;
}

const comBusca = (caminho: string, busca?: string) =>
  busca?.trim() ? `${caminho}?search=${encodeURIComponent(busca.trim())}` : caminho;

/** CRUD genérico de um recurso do DRF (ModelViewSet). */
function recurso<T extends { id: number }>(nome: string) {
  return {
    listar: (busca?: string) => requisicao<T[]>(comBusca(`/${nome}/`, busca)),
    obter: (id: number) => requisicao<T>(`/${nome}/${id}/`),
    criar: (dados: Omit<T, 'id'>) =>
      requisicao<T>(`/${nome}/`, { method: 'POST', body: JSON.stringify(dados) }),
    atualizar: (id: number, dados: Partial<T>) =>
      requisicao<T>(`/${nome}/${id}/`, { method: 'PATCH', body: JSON.stringify(dados) }),
    excluir: (id: number) => requisicao<void>(`/${nome}/${id}/`, { method: 'DELETE' }),
  };
}

export const unidadesApi = recurso<UnidadeAcademica>('unidades-academicas');
export const departamentosApi = recurso<Departamento>('departamentos');
export const cursosApi = recurso<Curso>('cursos');
export const alunosApi = recurso<Aluno>('alunos');
export const professoresApi = recurso<Professor>('professores');

/** Campos editáveis de um TCC no formulário. */
export type TccDados = Omit<Tcc, 'id' | 'arquivo' | 'status_display' | 'tipo_display' | 'idioma_display'>;

function paraFormData(dados: Partial<TccDados>, arquivo?: File | null): FormData {
  const form = new FormData();
  for (const [campo, valor] of Object.entries(dados)) {
    // null vira string vazia: é assim que o DRF limpa um campo opcional no multipart
    form.append(campo, valor === null || valor === undefined ? '' : String(valor));
  }
  if (arquivo) form.append('arquivo', arquivo);
  return form;
}

export const tccsApi = {
  listar: (busca?: string) => requisicao<Tcc[]>(comBusca('/tccs/', busca)),
  obter: (id: number) => requisicao<Tcc>(`/tccs/${id}/`),
  criar: (dados: TccDados, arquivo?: File | null) =>
    requisicao<Tcc>('/tccs/', { method: 'POST', body: paraFormData(dados, arquivo) }),
  atualizar: (id: number, dados: Partial<TccDados>, arquivo?: File | null) =>
    requisicao<Tcc>(`/tccs/${id}/`, { method: 'PATCH', body: paraFormData(dados, arquivo) }),
  alterarStatus: (id: number, status: StatusTcc) =>
    requisicao<Tcc>(`/tccs/${id}/`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  enviarArquivo: (id: number, arquivo: File) =>
    requisicao<Tcc>(`/tccs/${id}/`, { method: 'PATCH', body: paraFormData({}, arquivo) }),
  removerArquivo: (id: number) =>
    requisicao<Tcc>(`/tccs/${id}/`, { method: 'PATCH', body: JSON.stringify({ arquivo: null }) }),
  excluir: (id: number) => requisicao<void>(`/tccs/${id}/`, { method: 'DELETE' }),
  estatisticas: () => requisicao<Estatisticas>('/tccs/estatisticas/'),
};
