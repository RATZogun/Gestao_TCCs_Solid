import { createMemo } from 'solid-js';
import { getAlunos, getCursos, getDepartamentos, getProfessores, getUnidades, porId } from './queries';
import type { Tcc } from './types';

/**
 * Cadastros usados para mostrar nomes no lugar dos ids que a API devolve
 * (aluno, orientador, curso...). Chame durante a montagem do componente.
 */
export function useReferencias() {
  const alunos = createMemo(() => getAlunos(''));
  const professores = createMemo(() => getProfessores(''));
  const cursos = createMemo(() => getCursos());
  const departamentos = createMemo(() => getDepartamentos());
  const unidades = createMemo(() => getUnidades());

  const alunoPorId = createMemo(() => porId(alunos()));
  const professorPorId = createMemo(() => porId(professores()));
  const cursoPorId = createMemo(() => porId(cursos()));
  const departamentoPorId = createMemo(() => porId(departamentos()));
  const unidadePorId = createMemo(() => porId(unidades()));

  const aluno = (id: number) => alunoPorId().get(id);
  const professor = (id: number | null) => (id === null ? undefined : professorPorId().get(id));
  const cursoDoAluno = (id: number) => {
    const a = aluno(id);
    return a ? cursoPorId().get(a.curso) : undefined;
  };
  const departamentoDe = (professorId: number) => {
    const p = professor(professorId);
    return p ? departamentoPorId().get(p.departamento) : undefined;
  };

  /** Texto usado na busca local e na exportação. */
  const descrever = (t: Tcc) => ({
    aluno: aluno(t.aluno)?.nome ?? '',
    matricula: aluno(t.aluno)?.matricula ?? '',
    curso: cursoDoAluno(t.aluno)?.nome ?? '',
    orientador: professor(t.orientador)?.nome ?? '',
    coorientador: professor(t.coorientador)?.nome ?? '',
  });

  return {
    alunos, professores, cursos, departamentos, unidades,
    aluno, professor, cursoDoAluno, departamentoDe, unidadePorId, descrever,
  };
}
