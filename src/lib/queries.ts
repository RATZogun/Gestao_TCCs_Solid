/**
 * Leituras com cache do @solidjs/router. Cada `query` tem uma chave: depois de
 * uma alteração, `revalidate(chave)` faz as telas que a usam buscarem de novo.
 */
import { query, revalidate } from '@solidjs/router';
import { alunosApi, cursosApi, departamentosApi, professoresApi, tccsApi, unidadesApi } from './api';

export const getUnidades = query(() => unidadesApi.listar(), 'unidades');
export const getDepartamentos = query(() => departamentosApi.listar(), 'departamentos');
export const getCursos = query(() => cursosApi.listar(), 'cursos');
/** Alunos, professores e TCCs têm busca no servidor (?search=). */
export const getAlunos = query((busca: string = '') => alunosApi.listar(busca), 'alunos');
export const getProfessores = query((busca: string = '') => professoresApi.listar(busca), 'professores');
export const getTccs = query((busca: string = '') => tccsApi.listar(busca), 'tccs');
export const getTcc = query((id: number) => tccsApi.obter(id), 'tcc');
export const getEstatisticas = query(() => tccsApi.estatisticas(), 'estatisticas');

/** Depois de alterar um TCC, a listagem, o detalhe e o painel ficam desatualizados. */
export const revalidarTccs = () => revalidate([getTccs.key, getTcc.key, getEstatisticas.key]);

/** Monta um mapa id → registro para resolver chaves estrangeiras na tela. */
export function porId<T extends { id: number }>(lista: readonly T[] | undefined): Map<number, T> {
  return new Map((lista ?? []).map((item) => [item.id, item]));
}
