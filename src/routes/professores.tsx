import { createMemo } from 'solid-js';
import { PaginaCadastro, type ConfigCadastro } from '../components/PaginaCadastro';
import { professoresApi } from '../lib/api';
import { getDepartamentos, getProfessores, getTccs, porId } from '../lib/queries';
import type { Professor } from '../lib/types';

export default function Professores() {
  const departamentos = createMemo(() => getDepartamentos());
  const tccs = createMemo(() => getTccs(''));
  const deptoPorId = createMemo(() => porId(departamentos()));
  const orientacoes = (id: number) => tccs().filter((t) => t.orientador === id).length;
  const bancas = (id: number) =>
    tccs().filter((t) => [t.presidente, t.primeiro_membro, t.segundo_membro].includes(id)).length;

  const config: ConfigCadastro<Professor> = {
    titulo: 'Professores',
    descricao: 'Docentes que orientam, coorientam e compõem bancas. A busca por nome é feita pela API.',
    singular: 'Professor',
    carregar: (busca) => getProfessores(busca),
    buscaNoServidor: true,
    placeholderBusca: 'Buscar por nome…',
    colunas: [
      { titulo: 'Nome', ordenar: (p) => p.nome, celula: (p) => <strong>{p.nome}</strong> },
      {
        titulo: 'Departamento', ordenar: (p) => deptoPorId().get(p.departamento)?.sigla,
        celula: (p) => <span title={deptoPorId().get(p.departamento)?.nome}>{deptoPorId().get(p.departamento)?.sigla ?? '—'}</span>,
      },
      {
        titulo: 'Orientações', ordenar: (p) => orientacoes(p.id), classe: 'num',
        celula: (p) => <a href={`/tccs?orientador=${p.id}`}>{orientacoes(p.id)}</a>,
      },
      { titulo: 'Bancas', ordenar: (p) => bancas(p.id), celula: (p) => bancas(p.id), classe: 'num ocultar-m' },
    ],
    campos: [
      { nome: 'nome', rotulo: 'Nome', obrigatorio: true, maximo: 255, placeholder: 'Prof. Dr. Nome Sobrenome' },
      {
        nome: 'departamento', rotulo: 'Departamento', tipo: 'select', obrigatorio: true,
        opcoes: () => departamentos().map((d) => ({ valor: d.id, rotulo: `${d.sigla} · ${d.nome}` })),
      },
    ],
    vazio: () => ({ nome: '', departamento: null }),
    criar: (d) => professoresApi.criar(d),
    atualizar: (id, d) => professoresApi.atualizar(id, d),
    excluir: (id) => professoresApi.excluir(id),
    rotuloItem: (p) => p.nome,
    avisoExclusao: (p) =>
      `Atenção: o banco apaga em cascata os TCCs em que este professor é orientador ou membro da banca (${orientacoes(p.id)} orientação(ões), ${bancas(p.id)} banca(s)).`,
  };
  return <PaginaCadastro config={config} />;
}
