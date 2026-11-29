import { createMemo } from 'solid-js';
import { PaginaCadastro, type ConfigCadastro } from '../components/PaginaCadastro';
import { unidadesApi } from '../lib/api';
import { getDepartamentos, getUnidades } from '../lib/queries';
import type { UnidadeAcademica } from '../lib/types';

export default function Unidades() {
  const departamentos = createMemo(() => getDepartamentos());
  const contar = (id: number) => departamentos().filter((d) => d.unidade_academica === id).length;

  const config: ConfigCadastro<UnidadeAcademica> = {
    titulo: 'Unidades acadêmicas',
    descricao: 'Escolas, faculdades e institutos aos quais os departamentos pertencem.',
    singular: 'Unidade acadêmica',
    carregar: () => getUnidades(),
    buscaNoServidor: false,
    buscarEm: (u) => [u.nome, u.sigla],
    placeholderBusca: 'Buscar por nome ou sigla…',
    colunas: [
      { titulo: 'Sigla', ordenar: (u) => u.sigla, celula: (u) => <strong>{u.sigla}</strong>, classe: 'fixo' },
      { titulo: 'Nome', ordenar: (u) => u.nome, celula: (u) => u.nome },
      { titulo: 'Departamentos', ordenar: (u) => contar(u.id), celula: (u) => contar(u.id), classe: 'num' },
    ],
    campos: [
      { nome: 'nome', rotulo: 'Nome', obrigatorio: true, maximo: 255, placeholder: 'Instituto de Ciências Exatas e Tecnológicas' },
      { nome: 'sigla', rotulo: 'Sigla', obrigatorio: true, maximo: 10, placeholder: 'ICET', ajuda: 'Única, até 10 caracteres.' },
    ],
    vazio: () => ({ nome: '', sigla: '' }),
    criar: (d) => unidadesApi.criar(d),
    atualizar: (id, d) => unidadesApi.atualizar(id, d),
    excluir: (id) => unidadesApi.excluir(id),
    rotuloItem: (u) => `${u.nome} (${u.sigla})`,
    avisoExclusao: (u) =>
      `Atenção: o banco apaga em cascata os ${contar(u.id)} departamento(s) desta unidade, seus professores e os TCCs orientados por eles.`,
  };
  return <PaginaCadastro config={config} />;
}
