import { Title } from '@solidjs/meta';
import { useLocation } from '@solidjs/router';
import type { JSX } from '@solidjs/web';
import { createEffect, createSignal, Errored, For, Loading } from 'solid-js';
import { CaixaErro, Carregando } from './components/Comuns';
import {
  IconeAluno, IconeCurso, IconeDepartamento, IconeKanban, IconeLua, IconeMenu, IconePainel, IconeProfessor,
  IconeSol, IconeTcc, IconeUnidade,
} from './components/Icones';
import { AvisosProvider } from './components/Toast';
import { Router } from './router';
import './App.css';

type Tema = 'light' | 'dark';

function temaInicial(): Tema {
  try {
    const salvo = localStorage.getItem('tema');
    if (salvo === 'light' || salvo === 'dark') return salvo;
  } catch { /* navegação privada */ }
  return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

const MENU: { titulo: string; itens: { href: string; rotulo: string; icone: () => JSX.Element }[] }[] = [
  {
    titulo: 'Trabalhos',
    itens: [
      { href: '/', rotulo: 'Painel', icone: IconePainel },
      { href: '/tccs', rotulo: 'TCCs', icone: IconeTcc },
      { href: '/status', rotulo: 'Quadro de status', icone: IconeKanban },
    ],
  },
  {
    titulo: 'Cadastros',
    itens: [
      { href: '/alunos', rotulo: 'Alunos', icone: IconeAluno },
      { href: '/professores', rotulo: 'Professores', icone: IconeProfessor },
      { href: '/cursos', rotulo: 'Cursos', icone: IconeCurso },
      { href: '/departamentos', rotulo: 'Departamentos', icone: IconeDepartamento },
      { href: '/unidades', rotulo: 'Unidades acadêmicas', icone: IconeUnidade },
    ],
  },
];

function Layout(props: { children?: JSX.Element }) {
  const [tema, setTema] = createSignal<Tema>(temaInicial());
  const [menuAberto, setMenuAberto] = createSignal(false);
  const location = useLocation();

  createEffect(
    () => tema(),
    (t) => {
      document.documentElement.dataset.theme = t;
      try { localStorage.setItem('tema', t); } catch { /* ignora */ }
    },
  );
  // fecha o menu do celular ao trocar de página
  createEffect(() => location.pathname, () => { setMenuAberto(false); });

  return (
    <div class={['app', { 'menu-aberto': menuAberto() }]}>
      <aside class="sidebar" aria-label="Menu principal">
        <a href="/" class="marca">
          <span><strong>Gestão de TCCs</strong><small>UFLA · Solid 2.0</small></span>
        </a>
        <For each={MENU}>
          {(grupo) => (
            <nav class="nav" aria-label={grupo.titulo}>
              <div class="nav-titulo">{grupo.titulo}</div>
              <For each={grupo.itens}>
                {(item) => (
                  <a href={item.href}>
                    <item.icone />
                    {item.rotulo}
                  </a>
                )}
              </For>
            </nav>
          )}
        </For>
        <div class="sidebar-rodape">
          <button type="button" class="btn" onClick={() => setTema((t) => (t === 'dark' ? 'light' : 'dark'))}>
            {tema() === 'dark' ? <IconeSol /> : <IconeLua />}
            {tema() === 'dark' ? 'Tema claro' : 'Tema escuro'}
          </button>
        </div>
      </aside>
      <div class="fundo-menu" onClick={() => setMenuAberto(false)} />

      <div>
        <header class="topo-mobile">
          <button type="button" class="btn btn-icone" aria-label="Abrir menu" onClick={() => setMenuAberto(true)}>
            <IconeMenu />
          </button>
          <strong>Gestão de TCCs</strong>
          <button type="button" class="btn btn-icone" aria-label="Alternar tema"
            onClick={() => setTema((t) => (t === 'dark' ? 'light' : 'dark'))}>
            {tema() === 'dark' ? <IconeSol /> : <IconeLua />}
          </button>
        </header>
        <main class="conteudo" id="conteudo">
          <Errored fallback={(erro, tentar) => <div class="pagina"><CaixaErro erro={erro()} onTentar={tentar} /></div>}>
            <Loading fallback={<Carregando />}>{props.children}</Loading>
          </Errored>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Router>
      {(props) => (
        <AvisosProvider>
          <Title>Gestão de TCCs</Title>
          <Layout>{props.children}</Layout>
        </AvisosProvider>
      )}
    </Router>
  );
}
