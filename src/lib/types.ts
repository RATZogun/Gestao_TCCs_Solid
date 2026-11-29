/** Entidades da API de Gestão de TCCs (Django REST Framework). */

export interface UnidadeAcademica {
  id: number;
  nome: string;
  sigla: string;
}

export interface Departamento {
  id: number;
  nome: string;
  sigla: string;
  unidade_academica: number;
}

export interface Curso {
  id: number;
  nome: string;
  sigla: string;
  codigo: string;
}

export interface Aluno {
  id: number;
  nome: string;
  matricula: string;
  curso: number;
}

export interface Professor {
  id: number;
  nome: string;
  departamento: number;
}

export type StatusTcc = '0' | '1' | '2' | '3';
export type TipoTcc = 'MONOGRAFIA' | 'RELATORIO_ESTAGIO' | 'RELATORIO_TECNICO' | 'ARTIGO';
export type IdiomaTcc = 'PT' | 'EN';

export interface Tcc {
  id: number;
  titulo: string;
  resumo: string;
  palavras_chave: string;
  tipo: TipoTcc;
  idioma: IdiomaTcc;
  aluno: number;
  orientador: number;
  coorientador: number | null;
  presidente: number;
  primeiro_membro: number;
  segundo_membro: number;
  semestre_letivo_defesa: string | null;
  status: StatusTcc;
  /** URL absoluta do PDF, ou null quando ainda não foi enviado. */
  arquivo: string | null;
  status_display: string;
  tipo_display: string;
  idioma_display: string;
}

export interface Estatisticas {
  total_geral: number;
  por_status: Record<string, number>;
  por_tipo: Record<string, number>;
  por_idioma: Record<string, number>;
  por_semestre: Record<string, number>;
  por_orientador: Record<string, number>;
  por_coorientador: Record<string, number>;
  por_curso: Record<string, number>;
  por_departamento: Record<string, number>;
  por_unidade_academica: Record<string, number>;
}

/** Opções iguais às `choices` do models.py do backend. */
export const STATUS: { valor: StatusTcc; rotulo: string; cor: string }[] = [
  { valor: '0', rotulo: 'Em Elaboração', cor: 'elaboracao' },
  { valor: '1', rotulo: 'Enviado', cor: 'enviado' },
  { valor: '2', rotulo: 'Aprovado', cor: 'aprovado' },
  { valor: '3', rotulo: 'Reprovado', cor: 'reprovado' },
];

export const TIPOS: { valor: TipoTcc; rotulo: string }[] = [
  { valor: 'MONOGRAFIA', rotulo: 'Monografia' },
  { valor: 'RELATORIO_ESTAGIO', rotulo: 'Relatório de Estágio' },
  { valor: 'RELATORIO_TECNICO', rotulo: 'Relatório Técnico' },
  { valor: 'ARTIGO', rotulo: 'Artigo' },
];

export const IDIOMAS: { valor: IdiomaTcc; rotulo: string }[] = [
  { valor: 'PT', rotulo: 'Português' },
  { valor: 'EN', rotulo: 'Inglês' },
];

export const SEMESTRES: string[] = [
  '2020/1', '2020/2', '2021/1', '2021/2', '2022/1', '2022/2',
  '2023/1', '2023/2', '2024/1', '2024/2', '2025/1', '2025/2', '2026/1',
];

export const rotuloStatus = (s: StatusTcc) => STATUS.find((x) => x.valor === s)?.rotulo ?? s;
export const corStatus = (s: StatusTcc) => STATUS.find((x) => x.valor === s)?.cor ?? '';
