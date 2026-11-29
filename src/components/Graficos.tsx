import { createMemo, For, Show } from 'solid-js';

export interface Fatia {
  rotulo: string;
  valor: number;
  cor?: string;
}

const PALETA = Array.from({ length: 8 }, (_, i) => `var(--grafico-${i + 1})`);
const cor = (f: Fatia, i: number) => f.cor ?? PALETA[i % PALETA.length];

/** Converte um objeto { rótulo: total } da API em lista ordenada do maior para o menor. */
export function paraFatias(dados: Record<string, number> | undefined, ordenar = true): Fatia[] {
  const lista = Object.entries(dados ?? {}).map(([rotulo, valor]) => ({ rotulo, valor }));
  return ordenar ? lista.sort((a, b) => b.valor - a.valor) : lista;
}

/** Gráfico de rosca em SVG com legenda; fatias e legenda são clicáveis. */
export function GraficoRosca(props: { dados: Fatia[]; titulo: string; onClique?: (rotulo: string) => void }) {
  const total = createMemo(() => props.dados.reduce((s, f) => s + f.valor, 0));
  const R = 70;
  const C = 2 * Math.PI * R;
  const arcos = createMemo(() => {
    let acumulado = 0;
    return props.dados.map((f, i) => {
      const fracao = total() ? f.valor / total() : 0;
      const arco = { ...f, cor: cor(f, i), tamanho: fracao * C, inicio: acumulado * C, pct: fracao * 100 };
      acumulado += fracao;
      return arco;
    });
  });

  return (
    <div class="grafico-rosca">
      <svg viewBox="0 0 180 180" role="img" aria-label={props.titulo}>
        <circle cx="90" cy="90" r={R} fill="none" stroke="var(--superficie-2)" stroke-width="22" />
        <g transform="rotate(-90 90 90)">
          <For each={arcos()}>
            {(a) => (
              <circle
                class="rosca-fatia"
                cx="90" cy="90" r={R} fill="none" stroke={a.cor} stroke-width="22"
                stroke-dasharray={`${Math.max(a.tamanho - 2, 0)} ${C}`}
                stroke-dashoffset={-a.inicio}
                onClick={() => props.onClique?.(a.rotulo)}
              >
                <title>{a.rotulo}: {a.valor} ({a.pct.toFixed(0)}%)</title>
              </circle>
            )}
          </For>
        </g>
        <text x="90" y="86" text-anchor="middle" font-size="30" font-weight="800" fill="var(--texto)">{total()}</text>
        <text x="90" y="108" text-anchor="middle" font-size="12" fill="var(--texto-3)">TCCs</text>
      </svg>
      <div class="legenda">
        <For each={arcos()}>
          {(a) => (
            <button type="button" class="legenda-item" onClick={() => props.onClique?.(a.rotulo)}
              disabled={!props.onClique}>
              <span class="legenda-cor" style={{ background: a.cor }} />
              {a.rotulo}
              <strong>{a.valor} <span class="secundario">({a.pct.toFixed(0)}%)</span></strong>
            </button>
          )}
        </For>
      </div>
    </div>
  );
}

/** Barras horizontais, com limite de itens (o resto vira "Outros"). */
export function GraficoBarras(props: { dados: Fatia[]; limite?: number; corUnica?: string }) {
  const linhas = createMemo(() => {
    const limite = props.limite ?? 8;
    if (props.dados.length <= limite) return props.dados;
    const outros = props.dados.slice(limite - 1).reduce((s, f) => s + f.valor, 0);
    return [...props.dados.slice(0, limite - 1), { rotulo: 'Outros', valor: outros }];
  });
  const maximo = createMemo(() => Math.max(1, ...linhas().map((l) => l.valor)));

  return (
    <Show when={linhas().length} fallback={<p class="secundario">Sem dados.</p>}>
      <div class="barras">
        <For each={linhas()}>
          {(l, i) => (
            <div class="barra-linha">
              <span class="barra-rotulo" title={l.rotulo}>{l.rotulo}</span>
              <div class="barra-trilho">
                <div class="barra-valor"
                  style={{ width: `${(l.valor / maximo()) * 100}%`, background: props.corUnica ?? cor(l, i()) }} />
              </div>
              <strong>{l.valor}</strong>
            </div>
          )}
        </For>
      </div>
    </Show>
  );
}

/** Colunas verticais, para séries em ordem (semestres). */
export function GraficoColunas(props: { dados: Fatia[] }) {
  const maximo = createMemo(() => Math.max(1, ...props.dados.map((d) => d.valor)));
  return (
    <Show when={props.dados.length} fallback={<p class="secundario">Sem dados.</p>}>
      <div class="colunas" role="img" aria-label="TCCs por semestre de defesa">
        <For each={props.dados}>
          {(d) => (
            <div class="coluna-grafico" title={`${d.rotulo}: ${d.valor}`}>
              <div class="barra-v" style={{ height: `${(d.valor / maximo()) * 100}%` }}><span>{d.valor}</span></div>
              <small>{d.rotulo}</small>
            </div>
          )}
        </For>
      </div>
    </Show>
  );
}
