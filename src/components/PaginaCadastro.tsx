import { Title } from '@solidjs/meta';
import { revalidate, useSearchParams } from '@solidjs/router';
import type { JSX } from '@solidjs/web';
import { createMemo, createSignal, createStore, For, isPending, Loading, Show } from 'solid-js';
import { ApiError } from '../lib/api';
import { corresponde } from '../lib/texto';
import { Combobox, type Opcao } from './Combobox';
import { CampoBusca, Carregando } from './Comuns';
import { IconeEditar, IconeLixo, IconeMais } from './Icones';
import { Confirmacao, Modal } from './Modal';
import { Tabela, type Coluna } from './Tabela';
import { useAvisos } from './Toast';

export interface Campo {
  nome: string;
  rotulo: string;
  tipo?: 'texto' | 'select' | 'combo';
  /** Função para as opções poderem vir de dados carregados da API. */
  opcoes?: () => Opcao[];
  obrigatorio?: boolean;
  maximo?: number;
  ajuda?: string;
  placeholder?: string;
}

type Registro = { id: number };

export interface ConfigCadastro<T extends Registro> {
  titulo: string;
  descricao: string;
  singular: string;
  /** Busca no servidor (?search=) ou filtro local pelos campos de `buscarEm`. */
  carregar: (busca: string) => Promise<T[]>;
  buscaNoServidor: boolean;
  buscarEm?: (item: T) => (string | number | null | undefined)[];
  placeholderBusca: string;
  colunas: Coluna<T>[];
  campos: Campo[];
  vazio: () => Record<string, unknown>;
  criar: (dados: Omit<T, 'id'>) => Promise<T>;
  atualizar: (id: number, dados: Partial<T>) => Promise<T>;
  excluir: (id: number) => Promise<void>;
  /** Texto extra na confirmação de exclusão (registros que o banco apaga em cascata). */
  avisoExclusao?: (item: T) => JSX.Element;
  rotuloItem: (item: T) => string;
  /** Conteúdo extra no topo da tabela (ex.: filtro ativo vindo da URL). */
  topo?: () => JSX.Element;
}

/** Página completa de listagem, busca e cadastro (criar, editar, excluir) de uma entidade simples. */
export function PaginaCadastro<T extends Registro>(props: { config: ConfigCadastro<T> }) {
  const avisos = useAvisos();
  const [params, setParams] = useSearchParams();
  const busca = () => (typeof params.q === 'string' ? params.q : '');

  const itens = createMemo(() => props.config.carregar(props.config.buscaNoServidor ? busca() : ''));
  const filtrados = createMemo(() => {
    const lista = itens();
    if (props.config.buscaNoServidor || !busca()) return lista;
    return lista.filter((item) => corresponde(busca(), ...(props.config.buscarEm?.(item) ?? [])));
  });

  // ----- formulário (criar / editar)
  const [editando, setEditando] = createSignal<T | 'novo' | null>(null);
  const [form, setForm] = createStore<Record<string, unknown>>({});
  const [erros, setErros] = createSignal<Record<string, string[]>>({});
  const [salvando, setSalvando] = createSignal(false);

  const abrir = (item: T | 'novo') => {
    const base: Record<string, unknown> = item === 'novo' ? props.config.vazio() : { ...item };
    setForm((f) => {
      for (const k of Object.keys(f)) delete f[k];
      Object.assign(f, base);
    });
    setErros({});
    setEditando(() => item);
  };

  const validar = (): Record<string, string[]> => {
    const e: Record<string, string[]> = {};
    for (const c of props.config.campos) {
      const v = form[c.nome];
      if (c.obrigatorio && (v === '' || v === null || v === undefined)) e[c.nome] = ['Campo obrigatório.'];
      if (c.maximo && typeof v === 'string' && v.length > c.maximo) e[c.nome] = [`Máximo de ${c.maximo} caracteres.`];
    }
    return e;
  };

  const salvar = async (ev: SubmitEvent) => {
    ev.preventDefault();
    const locais = validar();
    setErros(locais);
    if (Object.keys(locais).length) return;
    const alvo = editando();
    setSalvando(true);
    try {
      const dados = Object.fromEntries(props.config.campos.map((c) => [c.nome, form[c.nome]])) as unknown as Omit<T, 'id'>;
      if (alvo === 'novo') await props.config.criar(dados);
      else if (alvo) await props.config.atualizar(alvo.id, dados as Partial<T>);
      revalidate(); // nomes aparecem em outras telas (TCCs, painel)
      avisos.sucesso(`${props.config.singular} ${alvo === 'novo' ? 'cadastrado(a)' : 'atualizado(a)'} com sucesso.`);
      setEditando(null);
    } catch (erro) {
      if (erro instanceof ApiError) {
        setErros(erro.campos);
        avisos.erro(erro.message);
      } else avisos.erro(String(erro));
    } finally {
      setSalvando(false);
    }
  };

  // ----- exclusão
  const [excluindo, setExcluindo] = createSignal<T | null>(null);
  const [ocupado, setOcupado] = createSignal(false);
  const confirmarExclusao = async () => {
    const item = excluindo();
    if (!item) return;
    setOcupado(true);
    try {
      await props.config.excluir(item.id);
      revalidate();
      avisos.sucesso(`“${props.config.rotuloItem(item)}” excluído(a).`);
      setExcluindo(null);
    } catch (erro) {
      avisos.erro(erro instanceof Error ? erro.message : String(erro));
    } finally {
      setOcupado(false);
    }
  };

  const colunas = createMemo<Coluna<T>[]>(() => [
    ...props.config.colunas,
    {
      titulo: 'Ações',
      classe: 'fixo',
      celula: (item) => (
        <div class="acoes">
          <button type="button" class="btn btn-p btn-icone" aria-label={`Editar ${props.config.rotuloItem(item)}`}
            title="Editar" onClick={() => abrir(item)}><IconeEditar /></button>
          <button type="button" class="btn btn-p btn-icone btn-perigo" aria-label={`Excluir ${props.config.rotuloItem(item)}`}
            title="Excluir" onClick={() => setExcluindo(() => item)}><IconeLixo /></button>
        </div>
      ),
    },
  ]);

  return (
    <div class="pagina">
      <Title>{props.config.titulo} · Gestão de TCCs</Title>
      <div class="cabecalho">
        <div>
          <h1>{props.config.titulo}</h1>
          <p>{props.config.descricao}</p>
        </div>
        <button type="button" class="btn btn-primario" onClick={() => abrir('novo')}>
          <IconeMais /> Novo(a) {props.config.singular.toLowerCase()}
        </button>
      </div>

      <div class="cartao lista-plana">
        <div class="cartao-cab">
          <CampoBusca valor={busca()} placeholder={props.config.placeholderBusca}
            onBusca={(q) => setParams({ q: q || undefined })} rotulo={`Buscar ${props.config.titulo.toLowerCase()}`} />
          <div class="acoes">
            {props.config.topo?.()}
            <span class="secundario">
              {props.config.buscaNoServidor ? 'Busca feita pela API' : 'Busca feita no navegador'}
            </span>
          </div>
        </div>
        <Loading fallback={<Carregando />}>
          <div class={{ atualizando: isPending(() => itens()) }}>
            <Tabela itens={filtrados()} colunas={colunas()} rotulo={props.config.titulo}
              vazio={busca() ? `Nada encontrado para “${busca()}”.` : 'Nenhum registro cadastrado.'} />
          </div>
        </Loading>
      </div>

      <Modal
        aberto={editando() !== null}
        titulo={editando() === 'novo' ? `Novo(a) ${props.config.singular.toLowerCase()}` : `Editar ${props.config.singular.toLowerCase()}`}
        onFechar={() => setEditando(null)}
      >
        <form onSubmit={salvar} novalidate>
          <div class="form-secao">
            <For each={props.config.campos}>
              {(c) => (
                <div class="campo">
                  <label for={`campo-${c.nome}`}>
                    {c.rotulo} <Show when={c.obrigatorio}><span class="obrigatorio">*</span></Show>
                  </label>
                  <Show when={c.tipo === 'combo'}>
                    <Combobox id={`campo-${c.nome}`} opcoes={c.opcoes?.() ?? []} valor={(form[c.nome] as number) ?? null}
                      invalido={!!erros()[c.nome]} onChange={(v) => setForm((f) => { f[c.nome] = v; })} />
                  </Show>
                  <Show when={c.tipo === 'select'}>
                    <select id={`campo-${c.nome}`} class={['entrada', { invalida: !!erros()[c.nome] }]}
                      value={String(form[c.nome] ?? '')}
                      onChange={(e) => {
                        const v = e.currentTarget.value;
                        setForm((f) => { f[c.nome] = v === '' ? null : Number(v); });
                      }}>
                      <option value="">Selecione…</option>
                      <For each={c.opcoes?.() ?? []}>{(o) => <option value={String(o.valor)}>{o.rotulo}</option>}</For>
                    </select>
                  </Show>
                  <Show when={!c.tipo || c.tipo === 'texto'}>
                    <input id={`campo-${c.nome}`} class={['entrada', { invalida: !!erros()[c.nome] }]}
                      value={String(form[c.nome] ?? '')} maxlength={c.maximo} placeholder={c.placeholder}
                      onInput={(e) => { const v = e.currentTarget.value; setForm((f) => { f[c.nome] = v; }); }} />
                  </Show>
                  <Show when={erros()[c.nome]}>
                    <span class="erro-campo">{erros()[c.nome]?.join(' ')}</span>
                  </Show>
                  <Show when={c.ajuda && !erros()[c.nome]}><span class="ajuda">{c.ajuda}</span></Show>
                </div>
              )}
            </For>
          </div>
          <div class="modal-rodape" style={{ padding: '20px 0 0' }}>
            <button type="button" class="btn" onClick={() => setEditando(null)}>Cancelar</button>
            <button type="submit" class="btn btn-primario" disabled={salvando()}>
              {salvando() ? 'Salvando…' : 'Salvar'}
            </button>
          </div>
        </form>
      </Modal>

      <Confirmacao
        aberto={excluindo() !== null}
        titulo={`Excluir ${props.config.singular.toLowerCase()}?`}
        ocupado={ocupado()}
        onCancelar={() => setExcluindo(null)}
        onConfirmar={confirmarExclusao}
        mensagem={
          <Show when={excluindo()}>
            {(item) => (
              <>
                <p style={{ margin: '0 0 10px' }}>
                  Você vai excluir <strong>{props.config.rotuloItem(item())}</strong>. Essa ação não pode ser desfeita.
                </p>
                <Show when={props.config.avisoExclusao}>
                  <div class="aviso">{props.config.avisoExclusao?.(item())}</div>
                </Show>
              </>
            )}
          </Show>
        }
      />
    </div>
  );
}
