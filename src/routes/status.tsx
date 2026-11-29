import { Title } from '@solidjs/meta';
import { action, createMemo, createOptimisticStore, createSignal, For, Loading, refresh, Show } from 'solid-js';
import { AvatarMini, CampoBusca, Carregando } from '../components/Comuns';
import { IconeEtiqueta, IconePdf, IconeStatus } from '../components/Icones';
import { useAvisos } from '../components/Toast';
import { tccsApi } from '../lib/api';
import { getTccs, revalidarTccs } from '../lib/queries';
import { useReferencias } from '../lib/referencias';
import { corresponde } from '../lib/texto';
import { rotuloStatus, STATUS, type StatusTcc, type Tcc } from '../lib/types';

/**
 * Quadro (kanban) para alterar o status arrastando o cartão entre colunas.
 * A mudança aparece na hora (escrita otimista) e é desfeita sozinha se a API recusar.
 */
export default function QuadroStatus() {
  const avisos = useAvisos();
  const ref = useReferencias();
  const [quadro, setQuadro] = createOptimisticStore<Tcc[]>(() => getTccs(''), []);
  const [filtro, setFiltro] = createSignal('');
  const [curso, setCurso] = createSignal('');
  const [arrastando, setArrastando] = createSignal<number | null>(null);
  const [alvo, setAlvo] = createSignal<StatusTcc | null>(null);
  const [salvando, setSalvando] = createSignal<number[]>([]);
  const mover = action(function* (t: Tcc, status: StatusTcc) {
    if (t.status === status) return;
    const id = t.id;
    setQuadro((lista) => {
      const item = lista.find((x) => x.id === id);
      if (item) item.status = status; // otimista: o cartão já muda de coluna
    });
    setSalvando((ids) => [...ids, id]);
    try {
      yield tccsApi.alterarStatus(id, status);
      avisos.sucesso(`“${t.titulo}” agora está em ${rotuloStatus(status)}.`);
      revalidarTccs();
      refresh(quadro); // confirma com o servidor; a escrita otimista sai quando o dado novo chega
    } catch (erro) {
      avisos.erro(`Não foi possível mover: ${erro instanceof Error ? erro.message : String(erro)}`);
    } finally {
      setSalvando((ids) => ids.filter((x) => x !== id));
    }
  });

  const visiveis = createMemo(() =>
    quadro.filter((t) => {
      const d = ref.descrever(t);
      return corresponde(filtro(), t.titulo, d.aluno, d.orientador)
        && (!curso() || String(ref.cursoDoAluno(t.aluno)?.id) === curso());
    }));
  const daColuna = (s: StatusTcc) => visiveis().filter((t) => t.status === s);

  return (
    <div class="pagina">
      <Title>Quadro de status · Gestão de TCCs</Title>
      <div class="cabecalho">
        <div>
          <h1>Quadro de status</h1>
          <p>Arraste um cartão para outra coluna para alterar o status.</p>
        </div>
      </div>

      <Loading fallback={<Carregando texto="Montando o quadro…" />}>
        <div class="filtros">
          <CampoBusca valor={filtro()} onBusca={setFiltro} placeholder="Filtrar por título, aluno ou orientador…"
            rotulo="Filtrar cartões" />
          <select class="entrada" aria-label="Curso" value={curso()} onChange={(e) => setCurso(e.currentTarget.value)}>
            <option value="">Todos os cursos</option>
            <For each={ref.cursos()}>{(c) => <option value={String(c.id)}>{c.sigla} · {c.nome}</option>}</For>
          </select>
          <span class="secundario">{visiveis().length} de {quadro.length} TCCs</span>
        </div>

        <div class="quadro">
          <For each={STATUS}>
            {(s) => (
              <section
                class={['quadro-coluna', s.cor, { alvo: alvo() === s.valor }]}
                aria-label={`${s.rotulo}: ${daColuna(s.valor).length} TCCs`}
                onDragOver={(e) => { e.preventDefault(); setAlvo(s.valor); }}
                onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setAlvo(null); }}
                onDrop={(e) => {
                  e.preventDefault();
                  setAlvo(null);
                  const id = Number(e.dataTransfer?.getData('text/plain'));
                  const t = quadro.find((x) => x.id === id);
                  if (t) void mover(t, s.valor);
                }}
              >
                <header class="quadro-cab">
                  <span class={['pilula', s.cor]}><IconeStatus status={s.valor} />{s.rotulo}</span>
                  <span class="contagem">{daColuna(s.valor).length}</span>
                </header>
                <div class="quadro-lista">
                  <For each={daColuna(s.valor)} fallback={<p class="quadro-vazio">Solte um cartão aqui</p>}>
                    {(t) => (
                      <article
                        class={['tarefa', { arrastando: arrastando() === t.id, salvando: salvando().includes(t.id) }]}
                        draggable="true"
                        onDragStart={(e) => { e.dataTransfer?.setData('text/plain', String(t.id)); setArrastando(t.id); }}
                        onDragEnd={() => setArrastando(null)}
                      >
                        <a class="tarefa-titulo" href={`/tccs/${t.id}`} draggable="false" title={t.titulo}>{t.titulo}</a>
                        <div class="tarefa-meta">
                          <span class="tarefa-pessoa" title={`Aluno: ${ref.aluno(t.aluno)?.nome ?? ''}`}>
                            <AvatarMini nome={ref.aluno(t.aluno)?.nome} />
                            <span class="tarefa-nome">{ref.aluno(t.aluno)?.nome}</span>
                          </span>
                          <Show when={ref.cursoDoAluno(t.aluno)?.sigla}>
                            <span class="tarefa-chip etiqueta"><IconeEtiqueta />{ref.cursoDoAluno(t.aluno)?.sigla}</span>
                          </Show>
                          <Show when={t.arquivo}>
                            <a class="tarefa-chip" href={t.arquivo!} target="_blank" rel="noopener" draggable="false" title="Abrir PDF"><IconePdf /></a>
                          </Show>
                        </div>
                        <span class="tarefa-pessoa secundaria" title={`Orientação: ${ref.professor(t.orientador)?.nome ?? ''}`}>
                          <AvatarMini nome={ref.professor(t.orientador)?.nome} />
                          <span class="tarefa-nome">Orientação: {ref.professor(t.orientador)?.nome}</span>
                        </span>
                      </article>
                    )}
                  </For>
                </div>
              </section>
            )}
          </For>
        </div>
      </Loading>
    </div>
  );
}
