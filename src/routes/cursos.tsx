import { createMemo } from 'solid-js';
import { PaginaCadastro, type ConfigCadastro } from '../components/PaginaCadastro';
import { cursosApi } from '../lib/api';
import { getAlunos, getCursos } from '../lib/queries';
import type { Curso } from '../lib/types';

export default function Cursos() {
  const alunos = createMemo(() => getAlunos(''));
  const contar = (id: number) => alunos().filter((a) => a.curso === id).length;

  const config: ConfigCadastro<Curso> = {
    titulo: 'Cursos',
    descricao: 'Cursos de graduação dos alunos que defendem TCC.',
    singular: 'Curso',
    carregar: () => getCursos(),
    buscaNoServidor: false,
    buscarEm: (c) => [c.nome, c.sigla, c.codigo],
    placeholderBusca: 'Buscar por nome, sigla ou código…',
    colunas: [
      { titulo: 'Código', ordenar: (c) => c.codigo, celula: (c) => <code>{c.codigo}</code>, classe: 'fixo' },
      { titulo: 'Sigla', ordenar: (c) => c.sigla, celula: (c) => <strong>{c.sigla}</strong>, classe: 'fixo' },
      { titulo: 'Nome', ordenar: (c) => c.nome, celula: (c) => c.nome },
      {
        titulo: 'Alunos', ordenar: (c) => contar(c.id), classe: 'num',
        celula: (c) => <a href={`/alunos?curso=${c.id}`}>{contar(c.id)}</a>,
      },
    ],
    campos: [
      { nome: 'nome', rotulo: 'Nome', obrigatorio: true, maximo: 255, placeholder: 'Sistemas de Informação' },
      { nome: 'sigla', rotulo: 'Sigla', obrigatorio: true, maximo: 10, placeholder: 'SI' },
      { nome: 'codigo', rotulo: 'Código', obrigatorio: true, maximo: 50, ajuda: 'Código único do curso.' },
    ],
    vazio: () => ({ nome: '', sigla: '', codigo: '' }),
    criar: (d) => cursosApi.criar(d),
    atualizar: (id, d) => cursosApi.atualizar(id, d),
    excluir: (id) => cursosApi.excluir(id),
    rotuloItem: (c) => `${c.nome} (${c.sigla})`,
    avisoExclusao: (c) =>
      `Atenção: o banco apaga em cascata os ${contar(c.id)} aluno(s) deste curso e os TCCs deles.`,
  };
  return <PaginaCadastro config={config} />;
}
