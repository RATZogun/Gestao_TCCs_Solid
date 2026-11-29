import { Title } from '@solidjs/meta';
import { useSearchParams } from '@solidjs/router';
import { createMemo, createSignal, For, isPending, Loading, Show } from 'solid-js';
import { AvatarMini, CampoBusca, Carregando, SeletorStatus, Vazio } from '../../components/Comuns';
import {
  IconeChevron, IconeDownload, IconeEditar, IconeEtiqueta, IconeMais, IconePdf, IconeStatus,
} from '../../components/Icones';
import { Tabela, type Coluna } from '../../components/Tabela';
import { useAvisos } from '../../components/Toast';
import { tccsApi } from '../../lib/api';
import { getTccs, revalidarTccs } from '../../lib/queries';
import { useReferencias } from '../../lib/referencias';
import { corStatus, SEMESTRES, STATUS, TIPOS, rotuloStatus, type StatusTcc, type Tcc } from '../../lib/types';

const texto = (v: unknown) => (typeof v === 'string' ? v : '');

function gruposRecolhidos(): StatusTcc[] {
  try { return JSON.parse(localStorage.getItem('tccs-recolhidos') ?? '[]'); } catch { return []; }
}

export default function ListaTccs() {
  const avisos = useAvisos();
  const ref = useReferencias();
  const [params, setParams] = useSearchParams();

  const busca = () => texto(params.q);
  const filtros = () => ({
    status: texto(params.status),
    tipo: texto(params.tipo),
    semestre: texto(params.semestre),
    curso: texto(params.curso),
    orientador: texto(params.orientador),
    pdf: texto(params.pdf),
  });

  const tccs = createMemo(() => getTccs(busca()));

  /** Filtros que a API não oferece (só título e resumo têm ?search=) são aplicados aqui. */
  const semStatus = createMemo(() => {
    const f = filtros();
    return tccs().filter((t) =>
      (!f.tipo || t.tipo === f.tipo)
      && (!f.semestre || t.semestre_letivo_defesa === f.semestre)
      && (!f.curso || String(ref.cursoDoAluno(t.aluno)?.id) === f.curso)
      && (!f.orientador || String(t.orientador) === f.orientador)
      && (!f.pdf || (f.pdf === 'com' ? !!t.arquivo : !t.arquivo)));
  });
  const filtrados = createMemo(() =>
    filtros().status ? semStatus().filter((t) => t.status === filtros().status) : semStatus());

  const statusVisiveis = () => STATUS.filter((s) => !filtros().status || s.valor === filtros().status);
  const doStatus = (s: StatusTcc) => filtrados().filter((t) => t.status === s);
  const [recolhidos, setRecolhidos] = createSignal<StatusTcc[]>(gruposRecolhidos());
  const alternarGrupo = (s: StatusTcc) => {
    const novos = recolhidos().includes(s) ? recolhidos().filter((x) => x !== s) : [...recolhidos(), s];
    setRecolhidos(novos);
    try { localStorage.setItem('tccs-recolhidos', JSON.stringify(novos)); } catch { return; }
  };
  const algumFiltro = () => Object.values(filtros()).some(Boolean) || !!busca();

  // ----- alterar status direto na tabela
  const [salvando, setSalvando] = createSignal<number | null>(null);
  const alterarStatus = async (t: Tcc, novo: StatusTcc) => {
    if (novo === t.status) return;
    setSalvando(t.id);
    try {
      await tccsApi.alterarStatus(t.id, novo);
      revalidarTccs();
      avisos.sucesso(`Status de “${t.titulo}” alterado para ${rotuloStatus(novo)}.`);
    } catch (erro) {
      avisos.erro(erro instanceof Error ? erro.message : String(erro));
    } finally {
      setSalvando(null);
    }
  };

  const exportarCsv = () => {
    const linhas = [['Título', 'Aluno', 'Matrícula', 'Curso', 'Orientador', 'Tipo', 'Semestre', 'Status', 'PDF']];
    for (const t of filtrados()) {
      const d = ref.descrever(t);
      linhas.push([t.titulo, d.aluno, d.matricula, d.curso, d.orientador, t.tipo_display,
        t.semestre_letivo_defesa ?? '', t.status_display, t.arquivo ?? '']);
    }
    const csv = linhas.map((l) => l.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(';')).join('\n');
    const url = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'tccs.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const colunas: Coluna<Tcc>[] = [
    {
      titulo: 'Título', ordenar: (t) => t.titulo,
      celula: (t) => (
        <div class="lista-titulo">
          <span class={['icone-status', corStatus(t.status)]} title={rotuloStatus(t.status)}><IconeStatus status={t.status} /></span>
          <div>
            <a href={`/tccs/${t.id}`} class="titulo-tcc">{t.titulo}</a>
            <span class="secundario">{t.tipo_display} · {t.idioma_display}</span>
          </div>
        </div>
      ),
    },
    {
      titulo: 'Aluno', ordenar: (t) => ref.aluno(t.aluno)?.nome,
      celula: (t) => (
        <div class="lista-pessoa">
          <AvatarMini nome={ref.aluno(t.aluno)?.nome} />
          <span>{ref.aluno(t.aluno)?.nome ?? '—'}</span>
          <Show when={ref.cursoDoAluno(t.aluno)?.sigla}>
            <span class="tarefa-chip etiqueta"><IconeEtiqueta />{ref.cursoDoAluno(t.aluno)?.sigla}</span>
          </Show>
        </div>
      ),
    },
    {
      titulo: 'Orientador', ordenar: (t) => ref.professor(t.orientador)?.nome, classe: 'ocultar-m',
      celula: (t) => (
        <div class="lista-pessoa">
          <AvatarMini nome={ref.professor(t.orientador)?.nome} />
          <span>{ref.professor(t.orientador)?.nome ?? '—'}</span>
        </div>
      ),
    },
    { titulo: 'Semestre', ordenar: (t) => t.semestre_letivo_defesa, celula: (t) => t.semestre_letivo_defesa ?? '—', classe: 'fixo ocultar-m' },
    {
      titulo: 'Status', ordenar: (t) => t.status, classe: 'fixo',
      celula: (t) => (
        <SeletorStatus status={t.status} desabilitado={salvando() === t.id}
          rotulo={`Alterar status de ${t.titulo}`} onAlterar={(novo) => alterarStatus(t, novo)} />
      ),
    },
    {
      titulo: 'PDF', ordenar: (t) => (t.arquivo ? 1 : 0), classe: 'fixo',
      celula: (t) => (
        <Show when={t.arquivo} fallback={<span class="secundario">—</span>}>
          {(url) => <a class="tarefa-chip" href={url()} target="_blank" rel="noopener" title="Abrir PDF"><IconePdf /> PDF</a>}
        </Show>
      ),
    },
    {
      titulo: '', classe: 'fixo',
      celula: (t) => (
        <a class="btn-linha" href={`/tccs/editar/${t.id}`} title="Editar" aria-label={`Editar ${t.titulo}`}>
          <IconeEditar />
        </a>
      ),
    },
  ];

  return (
    <div class="pagina">
      <Title>TCCs · Gestão de TCCs</Title>
      <div class="cabecalho">
        <div>
          <h1>Trabalhos de Conclusão de Curso</h1>
          <p>Busque por título ou resumo, filtre e altere o status sem sair da lista.</p>
        </div>
        <div class="acoes">
          <button type="button" class="btn" onClick={exportarCsv}><IconeDownload /> Exportar CSV</button>
          <a class="btn btn-primario" href="/tccs/novo"><IconeMais /> Novo TCC</a>
        </div>
      </div>

      <Loading fallback={<Carregando texto="Carregando TCCs…" />}>
        <div class="cartao lista-plana lista-tccs">
          <div class="cartao-cab" style={{ 'flex-wrap': 'wrap' }}>
            <CampoBusca valor={busca()} placeholder="Buscar por título ou resumo…" rotulo="Buscar TCCs"
              carregando={isPending(() => tccs())} onBusca={(q) => setParams({ q: q || undefined })} />
            <div class="filtros">
              <select class="entrada" aria-label="Status" value={filtros().status}
                onChange={(e) => setParams({ status: e.currentTarget.value || undefined })}>
                <option value="">Todos os status</option>
                <For each={STATUS}>{(s) => <option value={s.valor}>{s.rotulo}</option>}</For>
              </select>
              <select class="entrada" aria-label="Tipo" value={filtros().tipo}
                onChange={(e) => setParams({ tipo: e.currentTarget.value || undefined })}>
                <option value="">Todos os tipos</option>
                <For each={TIPOS}>{(t) => <option value={t.valor}>{t.rotulo}</option>}</For>
              </select>
              <select class="entrada" aria-label="Semestre de defesa" value={filtros().semestre}
                onChange={(e) => setParams({ semestre: e.currentTarget.value || undefined })}>
                <option value="">Todos os semestres</option>
                <For each={SEMESTRES}>{(s) => <option value={s}>{s}</option>}</For>
              </select>
              <select class="entrada" aria-label="Curso" value={filtros().curso}
                onChange={(e) => setParams({ curso: e.currentTarget.value || undefined })}>
                <option value="">Todos os cursos</option>
                <For each={ref.cursos()}>{(c) => <option value={String(c.id)}>{c.sigla} · {c.nome}</option>}</For>
              </select>
              <select class="entrada" aria-label="Orientador" value={filtros().orientador}
                onChange={(e) => setParams({ orientador: e.currentTarget.value || undefined })}>
                <option value="">Todos os orientadores</option>
                <For each={[...ref.professores()].sort((a, b) => a.nome.localeCompare(b.nome))}>
                  {(p) => <option value={String(p.id)}>{p.nome}</option>}
                </For>
              </select>
              <select class="entrada" aria-label="Arquivo PDF" value={filtros().pdf}
                onChange={(e) => setParams({ pdf: e.currentTarget.value || undefined })}>
                <option value="">Com ou sem PDF</option>
                <option value="com">Com PDF</option>
                <option value="sem">Sem PDF</option>
              </select>
              <Show when={algumFiltro()}>
                <button type="button" class="btn btn-p btn-fantasma"
                  onClick={() => setParams({ q: undefined, status: undefined, tipo: undefined, semestre: undefined, curso: undefined, orientador: undefined, pdf: undefined })}>
                  Limpar filtros
                </button>
              </Show>
            </div>
          </div>
          <Show when={filtrados().length}
            fallback={<Vazio titulo={algumFiltro() ? 'Nenhum TCC corresponde aos filtros.' : 'Nenhum TCC cadastrado.'} />}>
            <div class={['grupos', { atualizando: isPending(() => tccs()) }]}>
              <For each={statusVisiveis()}>
                {(s) => (
                  <section class={['grupo', s.cor]}>
                    <h2 class="grupo-cab">
                      <button type="button" class="grupo-botao" aria-controls={`grupo-${s.valor}`}
                        aria-expanded={recolhidos().includes(s.valor) ? 'false' : 'true'}
                        onClick={() => alternarGrupo(s.valor)}>
                        <span class="grupo-seta"><IconeChevron /></span>
                        <span class={['pilula', s.cor]}><IconeStatus status={s.valor} />{s.rotulo}</span>
                        <span class="contagem">{doStatus(s.valor).length}</span>
                      </button>
                    </h2>
                    <Show when={!recolhidos().includes(s.valor)}>
                      <div id={`grupo-${s.valor}`}>
                        <Show when={doStatus(s.valor).length} fallback={<p class="grupo-vazio">Nenhum TCC com este status.</p>}>
                          <Tabela itens={doStatus(s.valor)} colunas={colunas} rotulo={`TCCs: ${s.rotulo}`} porPaginaInicial={10} />
                        </Show>
                      </div>
                    </Show>
                  </section>
                )}
              </For>
            </div>
          </Show>
        </div>
      </Loading>
    </div>
  );
}
