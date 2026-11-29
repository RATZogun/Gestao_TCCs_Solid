import { createMemo, createSignal, createStore, For, Show } from 'solid-js';
import { ApiError, tccsApi, type TccDados } from '../lib/api';
import { revalidarTccs } from '../lib/queries';
import { useReferencias } from '../lib/referencias';
import { IDIOMAS, SEMESTRES, STATUS, TIPOS, type Tcc } from '../lib/types';
import { Combobox, type Opcao } from './Combobox';
import { useAvisos } from './Toast';
import { UploadPdf } from './UploadPdf';

type Erros = Partial<Record<keyof TccDados | 'arquivo' | 'geral', string>>;

const VAZIO: TccDados = {
  titulo: '', resumo: '', palavras_chave: '', tipo: 'MONOGRAFIA', idioma: 'PT',
  aluno: 0, orientador: 0, coorientador: null, presidente: 0, primeiro_membro: 0, segundo_membro: 0,
  semestre_letivo_defesa: null, status: '0',
};

/** Só os campos editáveis (o objeto da API traz também arquivo e rótulos). */
const apenasCampos = (t: Tcc): TccDados =>
  Object.fromEntries(Object.keys(VAZIO).map((k) => [k, t[k as keyof Tcc]])) as unknown as TccDados;

/** Formulário de cadastro e edição de TCC (com upload do PDF). */
export function FormTcc(props: { inicial?: Tcc; onSalvo: (tcc: Tcc) => void; onCancelar: () => void }) {
  const avisos = useAvisos();
  const ref = useReferencias();
  // store derivado: começa com o TCC em edição (ou vazio) e depois é editado pelo usuário
  const [dados, setDados] = createStore<TccDados>((d) => {
    Object.assign(d, props.inicial ? apenasCampos(props.inicial) : VAZIO);
  }, { ...VAZIO });
  const [arquivo, setArquivo] = createSignal<File | null>(null);
  const [removerAtual, setRemoverAtual] = createSignal(false);
  const [erros, setErros] = createSignal<Erros>({});
  const [salvando, setSalvando] = createSignal(false);
  const [palavra, setPalavra] = createSignal('');

  const set = <K extends keyof TccDados>(campo: K, valor: TccDados[K]) =>
    setDados((d) => { d[campo] = valor; });

  // ----- palavras-chave como etiquetas (a API guarda separadas por vírgula)
  const palavras = createMemo(() => dados.palavras_chave.split(',').map((p) => p.trim()).filter(Boolean));
  const adicionarPalavra = () => {
    const nova = palavra().trim().replace(/,$/, '');
    if (nova && !palavras().some((p) => p.toLowerCase() === nova.toLowerCase())) {
      set('palavras_chave', [...palavras(), nova].join(', '));
    }
    setPalavra('');
  };
  const removerPalavra = (p: string) => set('palavras_chave', palavras().filter((x) => x !== p).join(', '));

  const opcoesAlunos = createMemo<Opcao[]>(() =>
    ref.alunos().map((a) => ({ valor: a.id, rotulo: a.nome, detalhe: `${a.matricula} · ${ref.cursoDoAluno(a.id)?.sigla ?? ''}` })));
  const opcoesProfessores = createMemo<Opcao[]>(() =>
    ref.professores().map((p) => ({ valor: p.id, rotulo: p.nome, detalhe: ref.departamentoDe(p.id)?.sigla })));

  /** Professores já escolhidos em outra função da banca (para não repetir). */
  const ocupadoNaBanca = (campo: 'presidente' | 'primeiro_membro' | 'segundo_membro') => (id: number) =>
    (['presidente', 'primeiro_membro', 'segundo_membro'] as const).some((c) => c !== campo && dados[c] === id);

  const validar = (): Erros => {
    const e: Erros = {};
    if (!dados.titulo.trim()) e.titulo = 'Informe o título.';
    if (!dados.resumo.trim()) e.resumo = 'Informe o resumo.';
    if (!palavras().length) e.palavras_chave = 'Informe ao menos uma palavra-chave.';
    if (!dados.aluno) e.aluno = 'Escolha o aluno.';
    if (!dados.orientador) e.orientador = 'Escolha o orientador.';
    if (dados.coorientador && dados.coorientador === dados.orientador) e.coorientador = 'O coorientador deve ser diferente do orientador.';
    if (!dados.presidente) e.presidente = 'Escolha o presidente da banca.';
    if (!dados.primeiro_membro) e.primeiro_membro = 'Escolha o 1º membro.';
    if (!dados.segundo_membro) e.segundo_membro = 'Escolha o 2º membro.';
    const banca = [dados.presidente, dados.primeiro_membro, dados.segundo_membro].filter(Boolean);
    if (new Set(banca).size !== banca.length) e.segundo_membro = 'Os três membros da banca devem ser pessoas diferentes.';
    return e;
  };

  const salvar = async (ev: SubmitEvent) => {
    ev.preventDefault();
    const locais = validar();
    setErros(locais);
    if (Object.keys(locais).length) {
      avisos.erro('Corrija os campos destacados.');
      document.querySelector<HTMLElement>('.invalida, .erro-campo')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    setSalvando(true);
    try {
      const corpo: TccDados = { ...apenasCampos(dados as unknown as Tcc), palavras_chave: palavras().join(', ') };
      let salvo = props.inicial
        ? await tccsApi.atualizar(props.inicial.id, corpo, arquivo())
        : await tccsApi.criar(corpo, arquivo());
      if (props.inicial?.arquivo && removerAtual() && !arquivo()) salvo = await tccsApi.removerArquivo(salvo.id);
      revalidarTccs();
      avisos.sucesso(props.inicial ? 'TCC atualizado.' : 'TCC cadastrado.');
      props.onSalvo(salvo);
    } catch (erro) {
      if (erro instanceof ApiError) {
        const e: Erros = {};
        for (const [campo, msgs] of Object.entries(erro.campos)) e[campo as keyof Erros] = msgs.join(' ');
        setErros(e);
        avisos.erro(erro.message);
      } else avisos.erro(String(erro));
    } finally {
      setSalvando(false);
    }
  };

  const Erro = (p: { campo: keyof Erros }) => <Show when={erros()[p.campo]}><span class="erro-campo">{erros()[p.campo]}</span></Show>;
  const inv = (campo: keyof Erros) => ({ invalida: !!erros()[campo] });

  return (
    <form onSubmit={salvar} novalidate class="cartao">
      <div class="cartao-corpo">
        <div class="form-secao">
          <h2>Dados do trabalho</h2>
          <div class="form-grade">
            <div class="campo inteiro">
              <label for="titulo">Título <span class="obrigatorio">*</span></label>
              <input id="titulo" class={['entrada', inv('titulo')]} value={dados.titulo} maxlength="255"
                onInput={(e) => set('titulo', e.currentTarget.value)} />
              <Erro campo="titulo" />
            </div>
            <div class="campo inteiro">
              <label for="resumo">Resumo <span class="obrigatorio">*</span></label>
              <textarea id="resumo" class={['entrada', inv('resumo')]} value={dados.resumo}
                onInput={(e) => set('resumo', e.currentTarget.value)} />
              <span class="ajuda">{dados.resumo.length} caracteres</span>
              <Erro campo="resumo" />
            </div>
            <div class="campo inteiro">
              <label for="palavra">Palavras-chave <span class="obrigatorio">*</span></label>
              <div class="chips">
                <For each={palavras()}>
                  {(p) => (
                    <span class="chip">{p}
                      <button type="button" aria-label={`Remover ${p}`} onClick={() => removerPalavra(p)}>×</button>
                    </span>
                  )}
                </For>
              </div>
              <input id="palavra" class={['entrada', inv('palavras_chave')]} value={palavra()}
                placeholder="Digite e tecle Enter ou vírgula"
                onInput={(e) => {
                  const v = e.currentTarget.value;
                  if (v.endsWith(',')) { setPalavra(v); adicionarPalavra(); e.currentTarget.value = ''; }
                  else setPalavra(v);
                }}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); adicionarPalavra(); } }}
                onBlur={() => adicionarPalavra()} />
              <Erro campo="palavras_chave" />
            </div>
            <div class="campo">
              <label for="tipo">Tipo</label>
              <select id="tipo" class="entrada" value={dados.tipo} onChange={(e) => set('tipo', e.currentTarget.value as TccDados['tipo'])}>
                <For each={TIPOS}>{(t) => <option value={t.valor}>{t.rotulo}</option>}</For>
              </select>
            </div>
            <div class="campo">
              <label for="idioma">Idioma</label>
              <select id="idioma" class="entrada" value={dados.idioma} onChange={(e) => set('idioma', e.currentTarget.value as TccDados['idioma'])}>
                <For each={IDIOMAS}>{(i) => <option value={i.valor}>{i.rotulo}</option>}</For>
              </select>
            </div>
            <div class="campo">
              <label for="semestre">Semestre letivo de defesa</label>
              <select id="semestre" class="entrada" value={dados.semestre_letivo_defesa ?? ''}
                onChange={(e) => set('semestre_letivo_defesa', e.currentTarget.value || null)}>
                <option value="">Ainda não definido</option>
                <For each={SEMESTRES}>{(s) => <option value={s}>{s}</option>}</For>
              </select>
            </div>
            <div class="campo">
              <label for="status">Status</label>
              <select id="status" class="entrada" value={dados.status} onChange={(e) => set('status', e.currentTarget.value as TccDados['status'])}>
                <For each={STATUS}>{(s) => <option value={s.valor}>{s.rotulo}</option>}</For>
              </select>
            </div>
          </div>
        </div>

        <div class="form-secao">
          <h2>Aluno e orientação</h2>
          <div class="form-grade">
            <div class="campo inteiro">
              <label for="aluno">Aluno <span class="obrigatorio">*</span></label>
              <Combobox id="aluno" opcoes={opcoesAlunos()} valor={dados.aluno || null} invalido={!!erros().aluno}
                placeholder="Busque por nome ou matrícula" onChange={(v) => set('aluno', v ?? 0)} />
              <Erro campo="aluno" />
            </div>
            <div class="campo">
              <label for="orientador">Orientador <span class="obrigatorio">*</span></label>
              <Combobox id="orientador" opcoes={opcoesProfessores()} valor={dados.orientador || null}
                invalido={!!erros().orientador} onChange={(v) => set('orientador', v ?? 0)} />
              <Erro campo="orientador" />
            </div>
            <div class="campo">
              <label for="coorientador">Coorientador</label>
              <Combobox id="coorientador" opcoes={opcoesProfessores()} valor={dados.coorientador} permitirVazio
                placeholder="Opcional" invalido={!!erros().coorientador}
                desabilitar={(id) => id === dados.orientador} onChange={(v) => set('coorientador', v)} />
              <Erro campo="coorientador" />
            </div>
          </div>
        </div>

        <div class="form-secao">
          <div class="cabecalho" style={{ 'align-items': 'center' }}>
            <h2>Banca examinadora</h2>
            <button type="button" class="btn btn-p" disabled={!dados.orientador}
              onClick={() => set('presidente', dados.orientador)}>Orientador preside a banca</button>
          </div>
          <div class="form-grade" style={{ 'grid-template-columns': 'repeat(3, minmax(0, 1fr))' }}>
            <div class="campo">
              <label for="presidente">Presidente <span class="obrigatorio">*</span></label>
              <Combobox id="presidente" opcoes={opcoesProfessores()} valor={dados.presidente || null}
                invalido={!!erros().presidente} desabilitar={ocupadoNaBanca('presidente')}
                onChange={(v) => set('presidente', v ?? 0)} />
              <Erro campo="presidente" />
            </div>
            <div class="campo">
              <label for="primeiro_membro">1º membro <span class="obrigatorio">*</span></label>
              <Combobox id="primeiro_membro" opcoes={opcoesProfessores()} valor={dados.primeiro_membro || null}
                invalido={!!erros().primeiro_membro} desabilitar={ocupadoNaBanca('primeiro_membro')}
                onChange={(v) => set('primeiro_membro', v ?? 0)} />
              <Erro campo="primeiro_membro" />
            </div>
            <div class="campo">
              <label for="segundo_membro">2º membro <span class="obrigatorio">*</span></label>
              <Combobox id="segundo_membro" opcoes={opcoesProfessores()} valor={dados.segundo_membro || null}
                invalido={!!erros().segundo_membro} desabilitar={ocupadoNaBanca('segundo_membro')}
                onChange={(v) => set('segundo_membro', v ?? 0)} />
              <Erro campo="segundo_membro" />
            </div>
          </div>
        </div>

        <div class="form-secao">
          <h2>Arquivo do trabalho (PDF)</h2>
          <UploadPdf
            arquivo={arquivo()}
            onArquivo={(f) => { setArquivo(f); setErros((e) => ({ ...e, arquivo: undefined })); }}
            urlAtual={removerAtual() ? null : props.inicial?.arquivo}
            onRemoverAtual={props.inicial?.arquivo ? () => setRemoverAtual(true) : undefined}
            erro={erros().arquivo}
          />
          <Show when={removerAtual()}>
            <div class="aviso">O PDF atual será removido ao salvar.{' '}
              <button type="button" class="btn btn-p btn-fantasma" onClick={() => setRemoverAtual(false)}>Desfazer</button>
            </div>
          </Show>
        </div>
      </div>
      <div class="modal-rodape" style={{ 'border-top': '1px solid var(--linha)' }}>
        <button type="button" class="btn" onClick={() => props.onCancelar()}>Cancelar</button>
        <button type="submit" class="btn btn-primario" disabled={salvando()}>
          {salvando() ? (arquivo() ? 'Enviando PDF…' : 'Salvando…') : props.inicial ? 'Salvar alterações' : 'Cadastrar TCC'}
        </button>
      </div>
    </form>
  );
}
