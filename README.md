# Gestão de TCCs · Front-end em Solid 2.0

Trabalho Prático "Implementação Front-end com Tecnologia Livre" da disciplina GAC116 Programação Web (UFLA).

Interface web para o Sistema de Gestão de TCCs que consome a API REST em Django REST Framework disponibilizada pelo professor ([ufla-prog-web/projeto-gestao-tccs](https://github.com/ufla-prog-web/projeto-gestao-tccs)). A tecnologia escolhida pelo grupo foi o **[Solid 2.0](https://www.solidjs.com/)**.

## Integrantes

| Nome | GitHub |
| --- | --- |
| Gilson dos Santos Júnior | [@RATZogun](https://github.com/RATZogun) |
| Luis Gustavo Silva Teodoro | [@Luis3Gustavo](https://github.com/Luis3Gustavo) |
| Maria Lina da Silva | [@Marialinaa](https://github.com/Marialinaa) |

## Funcionalidades

| Critério do trabalho | Onde está |
| --- | --- |
| Listagem e busca de entidades | `/alunos`, `/professores`, `/cursos`, `/departamentos`, `/unidades` e `/tccs`, com busca no servidor (`?search=`) onde a API oferece e busca local sem acento nas demais; ordenação por coluna e paginação. Em `/tccs`, os trabalhos ficam agrupados por status em seções recolhíveis, e o PDF tem link direto na linha |
| Criação de TCCs | `/tccs/novo`: formulário com seletores pesquisáveis para aluno, orientador, coorientador e banca, palavras-chave em etiquetas e validação antes do envio |
| Alteração de status | Pílula de status direto na lista de TCCs, etapas na página de detalhes e quadro Kanban em `/status` com arrastar e soltar (atualização otimista) |
| Gerenciamento de arquivos | Upload de PDF por arrastar e soltar ou clique (validação de tipo e tamanho), envio `multipart/form-data`, visualização do PDF dentro da página, download, troca e remoção do arquivo |
| Dashboard | `/`: indicadores e gráficos em SVG próprio a partir de `/api/tccs/estatisticas/`; clicar numa fatia abre a lista já filtrada |

Outros recursos:

- Cadastro, edição e exclusão de todas as entidades, com aviso de exclusão em cascata.
- Filtros da lista de TCCs guardados na URL (status, tipo, semestre, curso, orientador, com ou sem PDF), então dá para compartilhar o link ou voltar no navegador sem perder a busca.
- Exportação da lista filtrada de TCCs em CSV.
- Regras de negócio no formulário: coorientador diferente do orientador e membros da banca distintos.
- Tema claro (areia #e7d0b3, rosa #e0818e e vinho #76352b) e tema escuro AMOLED (fundo preto puro, azul-petróleo #01212d, azul #4bb2dc e laranja #ef420d), layout responsivo (celular, tablet e desktop), avisos (toasts) e mensagens de erro com opção de tentar de novo quando a API está fora do ar.

## Tecnologias

- [Solid 2.0](https://www.solidjs.com/) (`solid-js` e `@solidjs/web`)
- [@solidjs/router 2](https://github.com/solidjs/solid-router) com rotas por arquivos (`filesystem-routing`)
- [@solidjs/meta](https://github.com/solidjs/solid-meta) para o título de cada página
- [Vite 8](https://vite.dev/) com `@solidjs/vite-plugin`
- TypeScript, [Vitest](https://vitest.dev/) e [oxlint](https://oxc.rs/) com as regras do `eslint-plugin-solid`
- CSS próprio, sem framework de componentes, e ícones em SVG embutido

## Como executar

Pré-requisitos: Python 3.10+ e Node.js 22+.

### 1. Backend (API do professor)

```bash
git clone https://github.com/ufla-prog-web/projeto-gestao-tccs.git
cd projeto-gestao-tccs
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python load.py                   # dados de exemplo
python manage.py runserver 8000
```

A API fica em `http://127.0.0.1:8000/api/`.

### 2. Front-end

```bash
npm install
npm run dev
```

Acesse `http://localhost:3000`.

Se a API estiver em outro endereço, copie `.env.example` para `.env` e ajuste:

```bash
VITE_API_URL=http://127.0.0.1:8000/api
```

### Scripts

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento na porta 3000 |
| `npm run build` | Gera o site estático em `dist/client` |
| `npm run serve` | Serve o build para conferência |
| `npm test` | Testes unitários (Vitest) |
| `npm run lint` | Análise estática (oxlint + regras do Solid) |
| `npm run typecheck` | Checagem de tipos do TypeScript |

## Estrutura

```
src/
├── App.tsx              # layout (menu, tema) e limites de carregamento/erro
├── App.css              # design system: tokens de cor, componentes e responsividade
├── Document.tsx         # documento HTML (idioma, título, tema antes da pintura)
├── router.ts            # roteador com as rotas geradas a partir de src/routes
├── routes/              # uma página por arquivo
│   ├── index.tsx        # painel com estatísticas
│   ├── status.tsx       # quadro Kanban de status
│   ├── tccs/            # lista, novo, editar/[id] e detalhes [id]
│   └── alunos.tsx, professores.tsx, cursos.tsx, departamentos.tsx, unidades.tsx
├── components/          # tabela, formulário de TCC, upload, gráficos, modal, combobox…
└── lib/
    ├── api.ts           # cliente HTTP da API (JSON e multipart) e tratamento de erros do DRF
    ├── queries.ts       # consultas em cache do router e revalidação
    ├── referencias.ts   # junta ids com nomes (aluno, curso, departamento…)
    ├── types.ts         # tipos das entidades e constantes de status, tipo e idioma
    ├── texto.ts, pdf.ts # busca sem acento e validação de PDF
    └── __tests__/       # testes unitários
```

## Conceitos do Solid 2.0 usados

- **Reatividade fina**: `createSignal`, `createMemo` e `createStore`; só o trecho da tela que depende de um valor é atualizado, sem DOM virtual.
- **Dados assíncronos**: memos que retornam promessas (`createMemo(() => getTccs(busca()))`) dentro de `<Loading>`, com `<Errored>` para mostrar erros e tentar de novo. `isPending` indica uma busca em andamento sem esconder a tela.
- **Efeitos em duas fases**: `createEffect(origem, aplicar)` para aplicar o tema e fechar o menu do celular ao trocar de rota.
- **Atualização otimista**: o quadro Kanban usa `createOptimisticStore` com `action` para mover o cartão na hora e confirmar com a API em seguida; se a API recusar, o cartão volta.
- **Signals derivados graváveis**: `createSignal(() => props.valor)` mantém o campo de busca sincronizado com a URL.
- **Fluxo de controle**: `<Show>`, `<For>`, `<Portal>` (modais) e contexto para os avisos.
- **Router 2**: `query` com cache por chave, `revalidate` após cada alteração, `useSearchParams` para filtros na URL e pré-carregamento das rotas ao passar o mouse nos links.

## Observações sobre a API

- A busca por texto no servidor só existe para alunos (nome, matrícula), professores (nome) e TCCs (título, resumo); nas outras entidades a busca é feita no navegador.
- O Django envia `X-Frame-Options: DENY`, então o PDF é baixado e exibido a partir de um endereço `blob:` local.
- A exclusão no backend é em cascata (`on_delete=CASCADE`); a interface avisa o que será removido junto.
