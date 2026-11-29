import type { JSX } from '@solidjs/web';
import { createMemo, createSignal, For, Show } from 'solid-js';
import { comparar } from '../lib/texto';
import { Vazio } from './Comuns';
import { IconeSeta } from './Icones';

export interface Coluna<T> {
  titulo: string;
  /** Valor usado para ordenar; sem ele a coluna não é ordenável. */
  ordenar?: (item: T) => string | number | null | undefined;
  celula: (item: T) => JSX.Element;
  classe?: string;
}

/** Tabela com ordenação por coluna e paginação no cliente. */
export function Tabela<T extends { id: number }>(props: {
  itens: readonly T[];
  colunas: Coluna<T>[];
  vazio?: string;
  rotulo: string;
  porPaginaInicial?: number;
}) {
  const [ordem, setOrdem] = createSignal<{ coluna: number; asc: boolean } | null>(null);
  const [pagina, setPagina] = createSignal(1);
  const [porPagina, setPorPagina] = createSignal(() => props.porPaginaInicial ?? 10);

  const ordenados = createMemo(() => {
    const o = ordem();
    const lista = [...props.itens];
    const chave = o ? props.colunas[o.coluna]?.ordenar : undefined;
    if (o && chave) lista.sort((a, b) => comparar(chave(a), chave(b)) * (o.asc ? 1 : -1));
    return lista;
  });
  const totalPaginas = createMemo(() => Math.max(1, Math.ceil(ordenados().length / porPagina())));
  // se a busca reduzir a lista, a página atual pode deixar de existir
  const paginaAtual = createMemo(() => Math.min(pagina(), totalPaginas()));
  const visiveis = createMemo(() => {
    const inicio = (paginaAtual() - 1) * porPagina();
    return ordenados().slice(inicio, inicio + porPagina());
  });

  const alternarOrdem = (i: number) =>
    setOrdem((o) => (o?.coluna === i ? (o.asc ? { coluna: i, asc: false } : null) : { coluna: i, asc: true }));

  return (
    <Show when={props.itens.length} fallback={<Vazio titulo={props.vazio ?? 'Nenhum registro encontrado.'} />}>
      <div class="tabela-wrap">
        <table class="tabela" aria-label={props.rotulo}>
          <thead>
            <tr>
              <For each={props.colunas}>
                {(col, i) => (
                  <th
                    class={col.classe}
                    aria-sort={ordem()?.coluna === i() ? (ordem()?.asc ? 'ascending' : 'descending') : undefined}
                  >
                    <Show when={col.ordenar} fallback={col.titulo}>
                      <button type="button" onClick={() => alternarOrdem(i())}>
                        {col.titulo}
                        <IconeSeta para={ordem()?.coluna === i() ? (ordem()?.asc ? 'cima' : 'baixo') : 'ambos'} />
                      </button>
                    </Show>
                  </th>
                )}
              </For>
            </tr>
          </thead>
          <tbody>
            <For each={visiveis()} keyed={(item) => item.id}>
              {(item) => (
                <tr>
                  <For each={props.colunas}>{(col) => <td class={col.classe}>{col.celula(item())}</td>}</For>
                </tr>
              )}
            </For>
          </tbody>
        </table>
      </div>
      <div class="paginacao">
        <span>
          {ordenados().length} registro{ordenados().length === 1 ? '' : 's'} · página {paginaAtual()} de {totalPaginas()}
        </span>
        <div class="acoes">
          <label class="secundario">
            Por página{' '}
            <select class="entrada" value={String(porPagina())}
              onChange={(e) => { setPorPagina(Number(e.currentTarget.value)); setPagina(1); }}>
              <option value="10">10</option>
              <option value="25">25</option>
              <option value="50">50</option>
              <option value="100">100</option>
            </select>
          </label>
          <button type="button" class="btn btn-p" disabled={paginaAtual() <= 1}
            onClick={() => setPagina(paginaAtual() - 1)}>Anterior</button>
          <button type="button" class="btn btn-p" disabled={paginaAtual() >= totalPaginas()}
            onClick={() => setPagina(paginaAtual() + 1)}>Próxima</button>
        </div>
      </div>
    </Show>
  );
}
