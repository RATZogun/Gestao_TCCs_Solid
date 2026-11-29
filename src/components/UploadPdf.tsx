import { createSignal, Show } from 'solid-js';
import { tamanhoLegivel as tamanho, validarPdf } from '../lib/pdf';
import { nomeArquivo } from '../lib/texto';
import { IconeDownload, IconeLixo, IconeUpload } from './Icones';

/**
 * Área de upload: arrastar e soltar ou clicar para escolher. Mostra o PDF já
 * enviado (link) e o arquivo novo selecionado, que ainda não foi salvo.
 */
export function UploadPdf(props: {
  arquivo: File | null;
  onArquivo: (arquivo: File | null) => void;
  urlAtual?: string | null;
  onRemoverAtual?: () => void;
  erro?: string;
}) {
  const [arrastando, setArrastando] = createSignal(false);
  const [erroLocal, setErroLocal] = createSignal<string | null>(null);
  let input: HTMLInputElement | undefined;

  const escolher = (arquivo: File | undefined) => {
    if (!arquivo) return;
    const erro = validarPdf(arquivo);
    setErroLocal(erro);
    if (!erro) props.onArquivo(arquivo);
  };

  return (
    <div class="form-secao" style={{ gap: '10px' }}>
      <Show when={props.urlAtual && !props.arquivo}>
        <div class="arquivo-sel">
          <span class="icone-pdf">PDF</span>
          <div>
            <strong>{nomeArquivo(props.urlAtual!)}</strong>
            <span class="secundario">Arquivo atual</span>
          </div>
          <a class="btn btn-p" href={props.urlAtual!} target="_blank" rel="noopener"><IconeDownload /> Abrir</a>
          <Show when={props.onRemoverAtual}>
            <button type="button" class="btn btn-p btn-perigo" onClick={() => props.onRemoverAtual?.()}>
              <IconeLixo /> Remover
            </button>
          </Show>
        </div>
      </Show>

      <Show
        when={props.arquivo}
        fallback={
          <div
            class={['dropzone', { ativa: arrastando(), invalida: !!(erroLocal() || props.erro) }]}
            role="button"
            tabindex="0"
            aria-label="Selecionar arquivo PDF"
            onClick={() => input?.click()}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input?.click(); } }}
            onDragOver={(e) => { e.preventDefault(); setArrastando(true); }}
            onDragLeave={() => setArrastando(false)}
            onDrop={(e) => {
              e.preventDefault();
              setArrastando(false);
              escolher(e.dataTransfer?.files[0]);
            }}
          >
            <IconeUpload />
            <div><strong>{props.urlAtual ? 'Substituir o PDF' : 'Arraste o PDF do trabalho aqui'}</strong></div>
            <div class="secundario">ou clique para escolher · somente PDF, até 20 MB</div>
          </div>
        }
      >
        <div class="arquivo-sel">
          <span class="icone-pdf">PDF</span>
          <div>
            <strong>{props.arquivo!.name}</strong>
            <span class="secundario">{tamanho(props.arquivo!.size)} · será enviado ao salvar</span>
          </div>
          <button type="button" class="btn btn-p" onClick={() => props.onArquivo(null)}>Trocar</button>
        </div>
      </Show>

      <input
        ref={(el) => (input = el)}
        type="file"
        accept="application/pdf,.pdf"
        hidden
        onChange={(e) => { escolher(e.currentTarget.files?.[0]); e.currentTarget.value = ''; }}
      />
      <Show when={erroLocal() || props.erro}><span class="erro-campo">{erroLocal() || props.erro}</span></Show>
    </div>
  );
}
