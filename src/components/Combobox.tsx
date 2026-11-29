import { createMemo, createSignal, For, Show } from 'solid-js';
import { corresponde } from '../lib/texto';

export interface Opcao {
  valor: number;
  rotulo: string;
  detalhe?: string;
}

let contador = 0;

/**
 * Seletor com busca (combobox acessível): digita para filtrar, setas para
 * navegar, Enter para escolher, Esc para fechar. Útil para os 100 alunos.
 */
export function Combobox(props: {
  id?: string;
  opcoes: Opcao[];
  valor: number | null;
  onChange: (valor: number | null) => void;
  placeholder?: string;
  invalido?: boolean;
  permitirVazio?: boolean;
  desabilitar?: (valor: number) => boolean;
}) {
  const idLista = `combo-${++contador}`;
  const [aberto, setAberto] = createSignal(false);
  const [termo, setTermo] = createSignal('');
  const [ativo, setAtivo] = createSignal(0);

  const selecionada = createMemo(() => props.opcoes.find((o) => o.valor === props.valor));
  const filtradas = createMemo(() =>
    props.opcoes.filter((o) => corresponde(termo(), o.rotulo, o.detalhe)).slice(0, 60));

  const escolher = (o: Opcao | undefined) => {
    if (!o || props.desabilitar?.(o.valor)) return;
    props.onChange(o.valor);
    setAberto(false);
    setTermo('');
  };

  return (
    <div class="combo">
      <input
        id={props.id}
        class={['entrada', { invalida: !!props.invalido }]}
        role="combobox"
        aria-expanded={aberto() ? 'true' : 'false'}
        aria-controls={idLista}
        aria-autocomplete="list"
        autocomplete="off"
        placeholder={selecionada() ? '' : props.placeholder ?? 'Selecione…'}
        value={aberto() ? termo() : selecionada()?.rotulo ?? ''}
        onFocus={() => { setAberto(true); setAtivo(0); }}
        onBlur={() => setTimeout(() => setAberto(false), 120)}
        onInput={(e) => { setTermo(e.currentTarget.value); setAtivo(0); setAberto(true); }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') { e.preventDefault(); setAberto(true); setAtivo((i) => Math.min(i + 1, filtradas().length - 1)); }
          else if (e.key === 'ArrowUp') { e.preventDefault(); setAtivo((i) => Math.max(i - 1, 0)); }
          else if (e.key === 'Enter' && aberto()) { e.preventDefault(); escolher(filtradas()[ativo()]); }
          else if (e.key === 'Escape') { setAberto(false); }
        }}
      />
      <Show when={aberto()}>
        <ul class="combo-lista" id={idLista} role="listbox">
          <Show when={props.permitirVazio && !termo()}>
            <li class="combo-opcao" role="option" aria-selected={props.valor === null ? 'true' : 'false'}
              onMouseDown={(e) => { e.preventDefault(); props.onChange(null); setAberto(false); }}>
              <span class="secundario">Nenhum</span>
            </li>
          </Show>
          <For each={filtradas()} fallback={<li class="combo-vazio">Nada encontrado para “{termo()}”.</li>}>
            {(o, i) => (
              <li
                role="option"
                aria-selected={o.valor === props.valor ? 'true' : 'false'}
                aria-disabled={props.desabilitar?.(o.valor) ? 'true' : undefined}
                class={['combo-opcao', { ativa: i() === ativo(), selecionada: o.valor === props.valor }]}
                style={props.desabilitar?.(o.valor) ? { opacity: 0.45, cursor: 'not-allowed' } : undefined}
                onMouseDown={(e) => { e.preventDefault(); escolher(o); }}
                onMouseEnter={() => setAtivo(i())}
              >
                {o.rotulo}
                <Show when={o.detalhe}><small>{o.detalhe}</small></Show>
              </li>
            )}
          </For>
        </ul>
      </Show>
    </div>
  );
}
