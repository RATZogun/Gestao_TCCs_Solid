import { createMemo } from 'solid-js';
import { PaginaCadastro, type ConfigCadastro } from '../components/PaginaCadastro';
import { departamentosApi } from '../lib/api';
import { getDepartamentos, getProfessores, getUnidades, porId } from '../lib/queries';
import type { Departamento } from '../lib/types';

export default function Departamentos() {
  const unidades = createMemo(() => getUnidades());
  const professores = createMemo(() => getProfessores(''));
  const unidadePorId = createMemo(() => porId(unidades()));
  const contar = (id: number) => professores().filter((p) => p.departamento === id).length;
  const unidade = (d: Departamento) => unidadePorId().get(d.unidade_academica);

  const config: ConfigCadastro<Departamento> = {
    titulo: 'Departamentos',
    descricao: 'Departamentos acadêmicos e a unidade a que cada um pertence.',
    singular: 'Departamento',
    carregar: () => getDepartamentos(),
    buscaNoServidor: false,
    buscarEm: (d) => [d.nome, d.sigla, unidade(d)?.nome, unidade(d)?.sigla],
    placeholderBusca: 'Buscar por nome, sigla ou unidade…',
    colunas: [
      { titulo: 'Sigla', ordenar: (d) => d.sigla, celula: (d) => <strong>{d.sigla}</strong>, classe: 'fixo' },
      { titulo: 'Nome', ordenar: (d) => d.nome, celula: (d) => d.nome },
      {
        titulo: 'Unidade', ordenar: (d) => unidade(d)?.sigla,
        celula: (d) => <span title={unidade(d)?.nome}>{unidade(d)?.sigla ?? '—'}</span>,
      },
      { titulo: 'Professores', ordenar: (d) => contar(d.id), celula: (d) => contar(d.id), classe: 'num' },
    ],
    campos: [
      { nome: 'nome', rotulo: 'Nome', obrigatorio: true, maximo: 255 },
      { nome: 'sigla', rotulo: 'Sigla', obrigatorio: true, maximo: 10, ajuda: 'Única, até 10 caracteres.' },
      {
        nome: 'unidade_academica', rotulo: 'Unidade acadêmica', tipo: 'select', obrigatorio: true,
        opcoes: () => unidades().map((u) => ({ valor: u.id, rotulo: `${u.sigla} · ${u.nome}` })),
      },
    ],
    vazio: () => ({ nome: '', sigla: '', unidade_academica: null }),
    criar: (d) => departamentosApi.criar(d),
    atualizar: (id, d) => departamentosApi.atualizar(id, d),
    excluir: (id) => departamentosApi.excluir(id),
    rotuloItem: (d) => `${d.nome} (${d.sigla})`,
    avisoExclusao: (d) =>
      `Atenção: o banco apaga em cascata os ${contar(d.id)} professor(es) deste departamento e os TCCs orientados por eles.`,
  };
  return <PaginaCadastro config={config} />;
}
