import { createEffect, createMemo, Errored, Loading, Show } from 'solid-js';
import { Carregando } from './Comuns';
import { IconeDownload } from './Icones';

/**
 * O Django responde o PDF com X-Frame-Options: DENY, então um <iframe> direto
 * para a URL da API seria bloqueado. Baixamos o arquivo (a API libera CORS) e
 * mostramos uma cópia local (blob:), que o navegador permite embutir.
 */
function Quadro(props: { url: string }) {
  const local = createMemo(async () => {
    const resposta = await fetch(props.url);
    if (!resposta.ok) throw new Error(`O servidor respondeu ${resposta.status}.`);
    const blob = await resposta.blob();
    return URL.createObjectURL(new Blob([blob], { type: 'application/pdf' }));
  });
  // libera a cópia local quando o PDF muda ou a tela é fechada
  createEffect(() => local(), (endereco) => () => URL.revokeObjectURL(endereco));
  return <iframe class="pdf-visualizador" src={local()} title="Visualização do PDF do TCC" />;
}

export function VisualizadorPdf(props: { url: string }) {
  return (
    <Errored fallback={(erro) => (
      <div class="aviso">
        Não foi possível pré-visualizar o PDF ({String((erro() as Error)?.message ?? erro())}).{' '}
        <a href={props.url} target="_blank" rel="noopener">Abrir em outra aba</a>
      </div>
    )}>
      <Loading fallback={<Carregando texto="Carregando PDF…" />}>
        <Show when={props.url} keyed>{(url) => <Quadro url={url} />}</Show>
      </Loading>
      <a class="btn btn-p" href={props.url} target="_blank" rel="noopener" style={{ 'margin-top': '10px' }}>
        <IconeDownload /> Baixar PDF
      </a>
    </Errored>
  );
}
