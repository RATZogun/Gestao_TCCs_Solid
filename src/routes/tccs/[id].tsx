import { Title } from '@solidjs/meta';
import { useNavigate, useParams } from '@solidjs/router';
import { createMemo, createSignal, For, Show } from 'solid-js';
import { iniciais, StatusBadge } from '../../components/Comuns';
import { IconeEditar, IconeLixo, IconeUpload } from '../../components/Icones';
import { Confirmacao } from '../../components/Modal';
import { useAvisos } from '../../components/Toast';
import { UploadPdf } from '../../components/UploadPdf';
import { VisualizadorPdf } from '../../components/VisualizadorPdf';
import { tccsApi } from '../../lib/api';
import { getTcc, revalidarTccs } from '../../lib/queries';
import { useReferencias } from '../../lib/referencias';
import { rotuloStatus, STATUS, type StatusTcc } from '../../lib/types';

const DICA_STATUS: Record<StatusTcc, string> = {
  '0': 'O aluno ainda está escrevendo',
  '1': 'Entregue para a banca',
  '2': 'Aprovado pela banca',
  '3': 'Reprovado pela banca',
};

export default function DetalheTcc() {
  const params = useParams();
  const navigate = useNavigate();
  const avisos = useAvisos();
  const ref = useReferencias();
  const tcc = createMemo(() => getTcc(Number(params.id)));

  const [ocupado, setOcupado] = createSignal<string | null>(null);

  const alterarStatus = async (novo: StatusTcc) => {
    const t = tcc();
    if (novo === t.status) return;
    setOcupado('status');
    try {
      await tccsApi.alterarStatus(t.id, novo);
      revalidarTccs();
      avisos.sucesso(`Status alterado para ${rotuloStatus(novo)}.`);
    } catch (erro) {
      avisos.erro(erro instanceof Error ? erro.message : String(erro));
    } finally {
      setOcupado(null);
    }
  };

  // ----- PDF
  const [novoPdf, setNovoPdf] = createSignal<File | null>(null);
  const enviarPdf = async () => {
    const arquivo = novoPdf();
    if (!arquivo) return;
    setOcupado('pdf');
    try {
      await tccsApi.enviarArquivo(tcc().id, arquivo);
      setNovoPdf(null);
      revalidarTccs();
      avisos.sucesso('PDF enviado.');
    } catch (erro) {
      avisos.erro(erro instanceof Error ? erro.message : String(erro));
    } finally {
      setOcupado(null);
    }
  };
  const [confirmarRemocaoPdf, setConfirmarRemocaoPdf] = createSignal(false);
  const removerPdf = async () => {
    setOcupado('pdf');
    try {
      await tccsApi.removerArquivo(tcc().id);
      setConfirmarRemocaoPdf(false);
      revalidarTccs();
      avisos.sucesso('PDF removido.');
    } catch (erro) {
      avisos.erro(erro instanceof Error ? erro.message : String(erro));
    } finally {
      setOcupado(null);
    }
  };

  // ----- exclusão
  const [confirmarExclusao, setConfirmarExclusao] = createSignal(false);
  const excluir = async () => {
    setOcupado('excluir');
    try {
      await tccsApi.excluir(tcc().id);
      revalidarTccs();
      avisos.sucesso('TCC excluído.');
      navigate('/tccs', { replace: true });
    } catch (erro) {
      avisos.erro(erro instanceof Error ? erro.message : String(erro));
      setOcupado(null);
    }
  };

  const banca = () => {
    const t = tcc();
    return [
      { papel: 'Presidente', id: t.presidente },
      { papel: '1º membro', id: t.primeiro_membro },
      { papel: '2º membro', id: t.segundo_membro },
    ];
  };

  return (
    <div class="pagina">
      <Title>{tcc().titulo} · Gestão de TCCs</Title>
      <div class="cabecalho">
        <div style={{ 'min-width': 0 }}>
          <div class="migalhas"><a href="/tccs">TCCs</a> / #{tcc().id}</div>
          <h1>{tcc().titulo}</h1>
          <p class="acoes" style={{ 'margin-top': '8px' }}>
            <StatusBadge status={tcc().status} />
            <span>{tcc().tipo_display} · {tcc().idioma_display}</span>
            <Show when={tcc().semestre_letivo_defesa}>{(s) => <span>· defesa em {s()}</span>}</Show>
          </p>
        </div>
        <div class="acoes">
          <a class="btn" href={`/tccs/editar/${tcc().id}`}><IconeEditar /> Editar</a>
          <button type="button" class="btn btn-perigo" onClick={() => setConfirmarExclusao(true)}><IconeLixo /> Excluir</button>
        </div>
      </div>

      <section class="cartao cartao-corpo" aria-labelledby="titulo-status">
        <h2 id="titulo-status" style={{ 'margin-bottom': '12px' }}>Alterar status</h2>
        <div class="etapas" role="group" aria-label="Status do TCC">
          <For each={STATUS}>
            {(s) => (
              <button
                type="button"
                class={['etapa', s.cor, { atual: tcc().status === s.valor }]}
                aria-pressed={tcc().status === s.valor ? 'true' : 'false'}
                disabled={tcc().status === s.valor || ocupado() === 'status'}
                onClick={() => alterarStatus(s.valor)}
              >
                {s.rotulo}
                <small>{tcc().status === s.valor ? 'Status atual' : DICA_STATUS[s.valor]}</small>
              </button>
            )}
          </For>
        </div>
      </section>

      <div class="detalhe">
        <div class="grade">
          <section class="cartao cartao-corpo">
            <h2 style={{ 'margin-bottom': '10px' }}>Resumo</h2>
            <p class="resumo">{tcc().resumo}</p>
            <div class="chips" style={{ 'margin-top': '14px' }}>
              <For each={tcc().palavras_chave.split(',').map((p) => p.trim()).filter(Boolean)}>
                {(p) => <a class="chip" href={`/tccs?q=${encodeURIComponent(p)}`}>{p}</a>}
              </For>
            </div>
          </section>

          <section class="cartao cartao-corpo">
            <div class="cabecalho" style={{ 'margin-bottom': '12px' }}>
              <h2>Arquivo do trabalho</h2>
              <Show when={tcc().arquivo && !novoPdf()}>
                <button type="button" class="btn btn-p btn-perigo" disabled={ocupado() === 'pdf'}
                  onClick={() => setConfirmarRemocaoPdf(true)}><IconeLixo /> Remover PDF</button>
              </Show>
            </div>
            <Show when={novoPdf() ? null : tcc().arquivo}>
              {(url) => <VisualizadorPdf url={url()} />}
            </Show>
            <div style={{ 'margin-top': '14px' }}>
              <UploadPdf arquivo={novoPdf()} onArquivo={setNovoPdf} />
              <Show when={novoPdf()}>
                <div class="acoes" style={{ 'margin-top': '10px' }}>
                  <button type="button" class="btn btn-primario" disabled={ocupado() === 'pdf'} onClick={enviarPdf}>
                    <IconeUpload /> {ocupado() === 'pdf' ? 'Enviando…' : tcc().arquivo ? 'Substituir PDF' : 'Enviar PDF'}
                  </button>
                  <button type="button" class="btn" onClick={() => setNovoPdf(null)}>Cancelar</button>
                </div>
              </Show>
            </div>
          </section>
        </div>

        <aside class="grade">
          <section class="cartao cartao-corpo">
            <h2 style={{ 'margin-bottom': '12px' }}>Aluno e orientação</h2>
            <dl class="info">
              <dt>Aluno</dt>
              <dd>
                <strong>{ref.aluno(tcc().aluno)?.nome ?? '—'}</strong>
                <span class="secundario" style={{ display: 'block' }}>
                  {ref.aluno(tcc().aluno)?.matricula} · {ref.cursoDoAluno(tcc().aluno)?.nome}
                </span>
              </dd>
              <dt>Orientador</dt>
              <dd>
                <a href={`/tccs?orientador=${tcc().orientador}`}>{ref.professor(tcc().orientador)?.nome ?? '—'}</a>
                <span class="secundario" style={{ display: 'block' }}>{ref.departamentoDe(tcc().orientador)?.nome}</span>
              </dd>
              <dt>Coorientador</dt>
              <dd>{ref.professor(tcc().coorientador)?.nome ?? <span class="secundario">Não há</span>}</dd>
            </dl>
          </section>
          <section class="cartao cartao-corpo">
            <h2 style={{ 'margin-bottom': '12px' }}>Banca examinadora</h2>
            <ul class="banca">
              <For each={banca()}>
                {(m) => (
                  <li>
                    <span class="avatar">{iniciais(ref.professor(m.id)?.nome ?? '?')}</span>
                    <span>
                      {ref.professor(m.id)?.nome ?? '—'}
                      <small>{m.papel}{m.id === tcc().orientador ? ' · orientador' : ''} · {ref.departamentoDe(m.id)?.sigla}</small>
                    </span>
                  </li>
                )}
              </For>
            </ul>
          </section>
        </aside>
      </div>

      <Confirmacao
        aberto={confirmarExclusao()}
        titulo="Excluir TCC?"
        ocupado={ocupado() === 'excluir'}
        onCancelar={() => setConfirmarExclusao(false)}
        onConfirmar={excluir}
        mensagem={<p style={{ margin: 0 }}>O TCC <strong>{tcc().titulo}</strong> e o PDF dele serão excluídos. Essa ação não pode ser desfeita.</p>}
      />
      <Confirmacao
        aberto={confirmarRemocaoPdf()}
        titulo="Remover o PDF?"
        textoConfirmar="Remover"
        ocupado={ocupado() === 'pdf'}
        onCancelar={() => setConfirmarRemocaoPdf(false)}
        onConfirmar={removerPdf}
        mensagem={<p style={{ margin: 0 }}>O arquivo deixa de aparecer na listagem. Você pode enviar outro depois.</p>}
      />
    </div>
  );
}
