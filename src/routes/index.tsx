import { Title } from '@solidjs/meta';
import { useNavigate } from '@solidjs/router';
import { createMemo, Show } from 'solid-js';
import { GraficoBarras, GraficoColunas, GraficoRosca, paraFatias } from '../components/Graficos';
import { IconeCheck, IconeGrafico, IconeMais, IconePdf, IconeTcc } from '../components/Icones';
import { getEstatisticas, getTccs } from '../lib/queries';
import { SEMESTRES, STATUS, TIPOS } from '../lib/types';

const COR_STATUS: Record<string, string> = {
  'Em Elaboração': 'var(--st-elaboracao)', Enviado: 'var(--st-enviado)',
  Aprovado: 'var(--st-aprovado)', Reprovado: 'var(--st-reprovado)',
};

export default function Painel() {
  const navigate = useNavigate();
  const est = createMemo(() => getEstatisticas());
  const tccs = createMemo(() => getTccs(''));

  const porStatus = (rotulo: string) => est().por_status[rotulo] ?? 0;
  const aprovados = () => porStatus('Aprovado');
  const avaliados = () => aprovados() + porStatus('Reprovado');
  const semPdf = () => tccs().filter((t) => !t.arquivo).length;

  const fatiasStatus = createMemo(() =>
    STATUS.map((s) => ({ rotulo: s.rotulo, valor: porStatus(s.rotulo), cor: COR_STATUS[s.rotulo] })));
  const fatiasSemestre = createMemo(() =>
    SEMESTRES.filter((s) => est().por_semestre[s]).map((s) => ({ rotulo: s, valor: est().por_semestre[s] })));

  const abrirStatus = (rotulo: string) => {
    const s = STATUS.find((x) => x.rotulo === rotulo);
    if (s) navigate(`/tccs?status=${s.valor}`);
  };
  const abrirTipo = (rotulo: string) => {
    const t = TIPOS.find((x) => x.rotulo === rotulo);
    if (t) navigate(`/tccs?tipo=${t.valor}`);
  };

  return (
    <div class="pagina">
      <Title>Painel · Gestão de TCCs</Title>
      <div class="cabecalho">
        <div>
          <h1>Painel</h1>
          <p>Visão geral dos TCCs a partir do endpoint de estatísticas da API.</p>
        </div>
        <a class="btn btn-primario" href="/tccs/novo"><IconeMais /> Novo TCC</a>
      </div>

      <div class="grade grade-4">
        <a class="cartao kpi" href="/tccs" style={{ color: 'inherit', 'text-decoration': 'none' }}>
          <span class="kpi-icone"><IconeTcc /></span>
          <span>TCCs cadastrados</span>
          <strong>{est().total_geral}</strong>
          <small>{Object.keys(est().por_curso).length} cursos · {Object.keys(est().por_orientador).length} orientadores</small>
        </a>
        <a class="cartao kpi" href="/tccs?status=2" style={{ color: 'inherit', 'text-decoration': 'none' }}>
          <span class="kpi-icone" style={{ background: 'var(--st-aprovado-bg)', color: 'var(--st-aprovado)' }}><IconeCheck /></span>
          <span>Aprovados</span>
          <strong>{aprovados()}</strong>
          <small>{porStatus('Enviado')} aguardando a banca</small>
        </a>
        <div class="cartao kpi">
          <span class="kpi-icone"><IconeGrafico /></span>
          <span>Taxa de aprovação</span>
          <strong>{avaliados() ? `${Math.round((aprovados() / avaliados()) * 100)}%` : '—'}</strong>
          <small>entre os {avaliados()} já avaliados</small>
        </div>
        <a class="cartao kpi" href="/tccs?pdf=sem" style={{ color: 'inherit', 'text-decoration': 'none' }}>
          <span class="kpi-icone" style={{ background: 'var(--perigo-suave)', color: 'var(--perigo)' }}><IconePdf /></span>
          <span>Sem PDF anexado</span>
          <strong>{semPdf()}</strong>
          <small>{est().total_geral - semPdf()} com arquivo enviado</small>
        </a>
      </div>

      <div class="grade grade-2">
        <section class="cartao">
          <div class="cartao-cab"><h2>Por status</h2><span class="secundario">clique para filtrar</span></div>
          <div class="cartao-corpo">
            <GraficoRosca dados={fatiasStatus()} titulo="TCCs por status" onClique={abrirStatus} />
          </div>
        </section>
        <section class="cartao">
          <div class="cartao-cab"><h2>Por tipo de trabalho</h2><span class="secundario">clique para filtrar</span></div>
          <div class="cartao-corpo">
            <GraficoRosca dados={paraFatias(est().por_tipo)} titulo="TCCs por tipo" onClique={abrirTipo} />
          </div>
        </section>
      </div>

      <section class="cartao">
        <div class="cartao-cab"><h2>Por semestre de defesa</h2></div>
        <div class="cartao-corpo"><GraficoColunas dados={fatiasSemestre()} /></div>
      </section>

      <div class="grade grade-2">
        <section class="cartao">
          <div class="cartao-cab"><h2>Orientadores com mais TCCs</h2></div>
          <div class="cartao-corpo"><GraficoBarras dados={paraFatias(est().por_orientador)} limite={8} corUnica="var(--grafico-1)" /></div>
        </section>
        <section class="cartao">
          <div class="cartao-cab"><h2>Por curso</h2></div>
          <div class="cartao-corpo"><GraficoBarras dados={paraFatias(est().por_curso)} /></div>
        </section>
        <section class="cartao">
          <div class="cartao-cab"><h2>Por departamento do orientador</h2></div>
          <div class="cartao-corpo"><GraficoBarras dados={paraFatias(est().por_departamento)} corUnica="var(--grafico-2)" /></div>
        </section>
        <section class="cartao">
          <div class="cartao-cab"><h2>Por unidade acadêmica</h2></div>
          <div class="cartao-corpo"><GraficoBarras dados={paraFatias(est().por_unidade_academica)} corUnica="var(--grafico-3)" /></div>
        </section>
      </div>

      <div class="grade grade-2">
        <section class="cartao">
          <div class="cartao-cab"><h2>Por idioma</h2></div>
          <div class="cartao-corpo"><GraficoBarras dados={paraFatias(est().por_idioma)} corUnica="var(--grafico-6)" /></div>
        </section>
        <section class="cartao">
          <div class="cartao-cab"><h2>Coorientações</h2></div>
          <div class="cartao-corpo">
            <Show when={Object.keys(est().por_coorientador).length} fallback={<p class="secundario">Nenhum TCC com coorientador.</p>}>
              <GraficoBarras dados={paraFatias(est().por_coorientador)} limite={6} corUnica="var(--grafico-5)" />
            </Show>
          </div>
        </section>
      </div>
    </div>
  );
}
