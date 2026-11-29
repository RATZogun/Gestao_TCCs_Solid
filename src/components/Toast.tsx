import type { ParentProps } from 'solid-js';
import { createContext, createStore, For, useContext } from 'solid-js';
import { IconeCheck, IconeX } from './Icones';

interface Aviso {
  id: number;
  texto: string;
  tipo: 'sucesso' | 'erro';
}

interface Avisos {
  sucesso: (texto: string) => void;
  erro: (texto: string) => void;
}

const AvisosContext = createContext<Avisos>();
let proximoId = 1;

/** Avisos flutuantes no canto da tela, que somem sozinhos após alguns segundos. */
export function AvisosProvider(props: ParentProps) {
  const [avisos, setAvisos] = createStore<Aviso[]>([]);

  const remover = (id: number) => setAvisos((lista) => lista.filter((a) => a.id !== id));
  const mostrar = (texto: string, tipo: Aviso['tipo']) => {
    const id = proximoId++;
    setAvisos((lista) => { lista.push({ id, texto, tipo }); });
    setTimeout(() => remover(id), tipo === 'erro' ? 7000 : 4000);
  };

  const api: Avisos = {
    sucesso: (texto) => mostrar(texto, 'sucesso'),
    erro: (texto) => mostrar(texto, 'erro'),
  };

  return (
    <AvisosContext value={api}>
      {props.children}
      <div class="toasts" role="status" aria-live="polite">
        <For each={avisos}>
          {(aviso) => (
            <div class={['toast', { erro: aviso.tipo === 'erro' }]}>
              <span>{aviso.tipo === 'erro' ? '⚠' : <IconeCheck />}</span>
              <span>{aviso.texto}</span>
              <button type="button" aria-label="Fechar aviso" onClick={() => remover(aviso.id)}><IconeX /></button>
            </div>
          )}
        </For>
      </div>
    </AvisosContext>
  );
}

export const useAvisos = () => useContext(AvisosContext);
