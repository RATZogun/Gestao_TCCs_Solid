import type { JSX } from '@solidjs/web';
import { Portal } from '@solidjs/web';
import { onSettled, Show } from 'solid-js';
import { IconeX } from './Icones';

interface ModalProps {
  aberto: boolean;
  titulo: string;
  descricao?: string;
  onFechar: () => void;
  children: JSX.Element;
  rodape?: JSX.Element;
  largura?: string;
}

/** Janela modal em Portal: fecha com Esc, com clique fora e devolve o foco ao conteúdo. */
export function Modal(props: ModalProps) {
  return (
    <Show when={props.aberto}>
      <Portal mount={document.body}>
        <CaixaModal {...props} />
      </Portal>
    </Show>
  );
}

function CaixaModal(props: ModalProps) {
  let caixa: HTMLDivElement | undefined;
  const anterior = document.activeElement as HTMLElement | null;

  onSettled(() => {
    // foca o primeiro campo (ou a própria caixa) ao abrir
    const alvo = caixa?.querySelector<HTMLElement>('input, select, textarea, button.btn-primario') ?? caixa;
    alvo?.focus();
    const tecla = (e: KeyboardEvent) => { if (e.key === 'Escape') props.onFechar(); };
    document.addEventListener('keydown', tecla);
    return () => {
      document.removeEventListener('keydown', tecla);
      anterior?.focus?.();
    };
  });

  return (
    <div class="overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) props.onFechar(); }}>
      <div
        class="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-titulo"
        tabindex="-1"
        ref={(el) => (caixa = el)}
        style={props.largura ? { width: `min(${props.largura}, 100%)` } : undefined}
      >
        <div class="modal-cab">
          <div>
            <h2 id="modal-titulo">{props.titulo}</h2>
            <Show when={props.descricao}><p class="secundario" style={{ margin: '4px 0 0' }}>{props.descricao}</p></Show>
          </div>
          <button type="button" class="btn btn-fantasma btn-icone" aria-label="Fechar" onClick={() => props.onFechar()}>
            <IconeX />
          </button>
        </div>
        <div class="modal-corpo">{props.children}</div>
        <Show when={props.rodape}><div class="modal-rodape">{props.rodape}</div></Show>
      </div>
    </div>
  );
}

/** Confirmação para ações destrutivas (exclusões). */
export function Confirmacao(props: {
  aberto: boolean;
  titulo: string;
  mensagem: JSX.Element;
  textoConfirmar?: string;
  ocupado?: boolean;
  onConfirmar: () => void;
  onCancelar: () => void;
}) {
  return (
    <Modal
      aberto={props.aberto}
      titulo={props.titulo}
      onFechar={props.onCancelar}
      largura="460px"
      rodape={
        <>
          <button type="button" class="btn" onClick={() => props.onCancelar()}>Cancelar</button>
          <button type="button" class="btn btn-perigo-cheio" disabled={props.ocupado} onClick={() => props.onConfirmar()}>
            {props.ocupado ? 'Excluindo…' : props.textoConfirmar ?? 'Excluir'}
          </button>
        </>
      }
    >
      <div style={{ color: 'var(--texto-2)' }}>{props.mensagem}</div>
    </Modal>
  );
}
