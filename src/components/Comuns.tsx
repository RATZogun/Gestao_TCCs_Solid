import type { JSX } from '@solidjs/web';
import { createSignal, For, onSettled, Show } from 'solid-js';
import { ApiError } from '../lib/api';
import { corStatus, rotuloStatus, STATUS, type StatusTcc } from '../lib/types';
import { IconeBusca, IconeVazio } from './Icones';

/** Campo de busca: digita num rascunho e só avisa a página depois de 350 ms sem digitar. */
export function CampoBusca(props: {
  valor: string;
  onBusca: (termo: string) => void;
  placeholder?: string;
  carregando?: boolean;
  rotulo?: string;
}) {
  // derivado da prop: se a URL mudar (voltar no navegador), o campo acompanha
  const [rascunho, setRascunho] = createSignal(() => props.valor);
  let timer: ReturnType<typeof setTimeout> | undefined;
  onSettled(() => () => clearTimeout(timer));

  return (
    <label class="busca">
      <span class="sr-only">{props.rotulo ?? 'Buscar'}</span>
      <IconeBusca />
      <input
        class="entrada"
        type="search"
        value={rascunho()}
        placeholder={props.placeholder ?? 'Buscar…'}
        onInput={(e) => {
          const termo = e.currentTarget.value;
          setRascunho(termo);
          clearTimeout(timer);
          timer = setTimeout(() => props.onBusca(termo), 350);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') { clearTimeout(timer); props.onBusca(e.currentTarget.value); }
        }}
      />
      <Show when={props.carregando}><span class="spinner" aria-label="Buscando" /></Show>
    </label>
  );
}

export function Carregando(props: { texto?: string }) {
  return <div class="carregando"><span class="spinner" /> {props.texto ?? 'Carregando…'}</div>;
}

export function Vazio(props: { titulo: string; children?: JSX.Element }) {
  return (
    <div class="vazio">
      <IconeVazio />
      <strong>{props.titulo}</strong>
      {props.children}
    </div>
  );
}

/** Mensagem de erro de uma chamada à API, com botão para tentar de novo. */
export function CaixaErro(props: { erro: unknown; onTentar?: () => void }) {
  const mensagem = () =>
    props.erro instanceof ApiError || props.erro instanceof Error ? props.erro.message : String(props.erro);
  return (
    <div class="cartao cartao-corpo" role="alert">
      <div class="alerta">
        <span><strong>Não foi possível carregar os dados.</strong> {mensagem()}</span>
        <Show when={props.onTentar}>
          <button type="button" class="btn btn-p" onClick={() => props.onTentar?.()}>Tentar de novo</button>
        </Show>
      </div>
    </div>
  );
}

export function StatusBadge(props: { status: StatusTcc }) {
  return <span class={['status', corStatus(props.status)]}>{rotuloStatus(props.status)}</span>;
}

/** Seletor de status em forma de "pílula", usado nas tabelas para alterar o status sem abrir o TCC. */
export function SeletorStatus(props: {
  status: StatusTcc;
  onAlterar: (novo: StatusTcc) => void;
  desabilitado?: boolean;
  rotulo?: string;
}) {
  return (
    <select
      class={['status-select', corStatus(props.status)]}
      value={props.status}
      disabled={props.desabilitado}
      aria-label={props.rotulo ?? 'Alterar status'}
      onChange={(e) => {
        const novo = e.currentTarget.value as StatusTcc;
        e.currentTarget.value = props.status; // a tela muda quando a API confirmar
        props.onAlterar(novo);
      }}
    >
      <For each={STATUS}>{(s) => <option value={s.valor}>{s.rotulo}</option>}</For>
    </select>
  );
}

/** Iniciais para os avatares da banca. */
export const iniciais = (nome: string) =>
  nome.replace(/^(Prof(a)?\.?\s*(Dr(a)?\.?\s*)?)/i, '').split(/\s+/).filter(Boolean)
    .slice(0, 2).map((p) => p[0]?.toUpperCase()).join('');

const corAvatar = (nome = '') => {
  let h = 0;
  for (const c of nome) h = (h * 31 + c.charCodeAt(0)) % 360;
  return `hsl(${h} 55% 42%)`;
};

export function AvatarMini(props: { nome?: string }) {
  return (
    <span class="avatar-mini" style={{ background: corAvatar(props.nome) }} aria-hidden="true">
      {iniciais(props.nome ?? '?')}
    </span>
  );
}
