import { useSearchParams } from '@solidjs/router';
import { createMemo, Show } from 'solid-js';
import { IconeX } from '../components/Icones';
import { PaginaCadastro, type ConfigCadastro } from '../components/PaginaCadastro';
import { alunosApi } from '../lib/api';
import { getAlunos, getCursos, getTccs, porId } from '../lib/queries';
import type { Aluno } from '../lib/types';

export default function Alunos() {
  const [params, setParams] = useSearchParams();
  const cursos = createMemo(() => getCursos());
  const tccs = createMemo(() => getTccs(''));
  const cursoPorId = createMemo(() => porId(cursos()));
  const cursoFiltro = () => (typeof params.curso === 'string' ? Number(params.curso) : null);
  const tccsDo = (id: number) => tccs().filter((t) => t.aluno === id);

  const config: ConfigCadastro<Aluno> = {
    titulo: 'Alunos',
    descricao: 'Alunos com matrícula e curso. A busca por nome ou matrícula é feita pela API.',
    singular: 'Aluno',
    carregar: async (busca) => {
      const filtro = cursoFiltro();
      const lista = await getAlunos(busca);
      return filtro ? lista.filter((a) => a.curso === filtro) : lista;
    },
    buscaNoServidor: true,
    placeholderBusca: 'Buscar por nome ou matrícula…',
    topo: () => (
      <Show when={cursoFiltro()}>
        {(id) => (
          <span class="chip">
            Curso: {cursoPorId().get(id())?.sigla ?? id()}
            <button type="button" aria-label="Remover filtro de curso" onClick={() => setParams({ curso: undefined })}>
              <IconeX />
            </button>
          </span>
        )}
      </Show>
    ),
    colunas: [
      { titulo: 'Matrícula', ordenar: (a) => a.matricula, celula: (a) => <code>{a.matricula}</code>, classe: 'fixo' },
      { titulo: 'Nome', ordenar: (a) => a.nome, celula: (a) => <strong>{a.nome}</strong> },
      {
        titulo: 'Curso', ordenar: (a) => cursoPorId().get(a.curso)?.nome,
        celula: (a) => <span title={cursoPorId().get(a.curso)?.nome}>{cursoPorId().get(a.curso)?.sigla ?? '—'}</span>,
      },
      {
        titulo: 'TCC', ordenar: (a) => tccsDo(a.id).length,
        celula: (a) => (
          <Show when={tccsDo(a.id)[0]} fallback={<span class="secundario">sem TCC</span>}>
            {(t) => <a href={`/tccs/${t().id}`} class="ocultar-m">{t().titulo}</a>}
          </Show>
        ),
      },
    ],
    campos: [
      { nome: 'nome', rotulo: 'Nome completo', obrigatorio: true, maximo: 255 },
      { nome: 'matricula', rotulo: 'Matrícula', obrigatorio: true, maximo: 50, ajuda: 'Única por aluno.' },
      {
        nome: 'curso', rotulo: 'Curso', tipo: 'select', obrigatorio: true,
        opcoes: () => cursos().map((c) => ({ valor: c.id, rotulo: `${c.sigla} · ${c.nome}` })),
      },
    ],
    vazio: () => ({ nome: '', matricula: '', curso: cursoFiltro() }),
    criar: (d) => alunosApi.criar(d),
    atualizar: (id, d) => alunosApi.atualizar(id, d),
    excluir: (id) => alunosApi.excluir(id),
    rotuloItem: (a) => `${a.nome} (${a.matricula})`,
    avisoExclusao: (a) => `Atenção: o banco apaga em cascata o(s) ${tccsDo(a.id).length} TCC(s) deste aluno.`,
  };
  return <PaginaCadastro config={config} />;
}
