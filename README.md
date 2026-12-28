# Chess.com Leaderboards

Classificação global do **Chess.com** por modalidade, construída com **Vue 3.5.48** (`<script setup lang="ts">`, Composition API + composables) e **TypeScript**, consumindo a **API pública do Chess.com** (com CORS liberado e sem chave de API).

![Captura de tela do Chess.com Leaderboards](docs/screenshot.png)

## Funcionalidades

- **Top 50 mundial** em Blitz, Rápidas, Bullet e Diárias, com posição, título, país (com bandeira), rating, tendência de posição, retrospecto vitórias–derrotas–empates e aproveitamento.
- **Busca na classificação** por usuário ou nome, **filtros por título e país** e **ordenação** por posição, vitórias, partidas ou usuário.
- **Resumo da classificação**: líder, média de rating, rating de corte, titulados e número de países.
- **Busca de jogador** por nome de usuário: nome, país, localização, seguidores, liga, rating FIDE, datas de cadastro e último acesso, posição no top 50 e tabela de rating atual, melhor rating, retrospecto e aproveitamento em cada modalidade, além de táticas e Puzzle Rush.
- **Lista de favoritos** salva no `localStorage`, mostrando a posição de cada favorito na modalidade selecionada.
- Modalidade selecionada também lembrada no `localStorage`.
- **Estados de carregamento, erro com nova tentativa e estado vazio**.
- Layout responsivo com tema escuro e interface em português (pt-BR).

## API utilizada

- `GET https://api.chess.com/pub/leaderboards`
- `GET https://api.chess.com/pub/player/{username}`
- `GET https://api.chess.com/pub/player/{username}/stats`

## Stack

- **Vue 3.5.48** (Composition API + `<script setup lang="ts">` + composables)
- **TypeScript 6** (modo estrito + `vue-tsc`)
- **Vite 8** + `@vitejs/plugin-vue`
- **Vitest 5** + `@vue/test-utils` + jsdom (testes com `fetch` mockado, sem rede)
- **ESLint** + `eslint-plugin-vue` + `typescript-eslint`
- **GitHub Actions** (CI em Node 22: lint, testes e build)

## Estrutura de pastas

```text
src/
├── components/ (StatePanel)
├── composables/ (useLocalStorage)
├── services/ (chessApi)
├── types/ (chess)
├── utils/ (chess: modalidades, países, filtros, ordenação, estatísticas e favoritos)
├── test/ (fixtures)
├── App.vue
├── main.ts
└── style.css
```

## Como rodar

```bash
npm install
npm run dev      # servidor de desenvolvimento
npm run lint     # ESLint
npm test         # testes unitários e de componente
npm run build    # checagem de tipos + build de produção
npm run preview  # pré-visualiza o build
```

Nenhuma chave de API é necessária.
