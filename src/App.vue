<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import StatePanel from "./components/StatePanel.vue";
import { useLocalStorage } from "./composables/useLocalStorage";
import { ApiError, fetchEstatisticas, fetchJogador, fetchLeaderboards } from "./services/chessApi";
import type { Estatisticas, Favorito, Jogador, Leaderboards, LiderJogador, ModalidadeKey } from "./types/chess";
import {
  MODALIDADES,
  alternarFavorito,
  aproveitamento,
  bandeira,
  codigoPais,
  ehFavorito,
  filtrarLideres,
  formatarDataUnix,
  formatarNumero,
  iniciais,
  linhasEstatisticas,
  modalidadeInfo,
  nomeExibicao,
  ordenarLideres,
  paisesDisponiveis,
  resumoLeaderboard,
  textoTendencia,
  titulosDisponiveis,
  type OrdemLideres,
} from "./utils/chess";

const modalidade = useLocalStorage<ModalidadeKey>("chess-leaderboards:modalidade", "live_blitz");
const favoritos = useLocalStorage<Favorito[]>("chess-leaderboards:favoritos", []);

const dados = ref<Leaderboards | null>(null);
const carregando = ref(false);
const erro = ref<string | null>(null);

const busca = ref("");
const titulo = ref("");
const pais = ref("");
const ordem = ref<OrdemLideres>("rank");

const buscaJogador = ref("");
const jogador = ref<Jogador | null>(null);
const stats = ref<Estatisticas | null>(null);
const carregandoJogador = ref(false);
const erroJogador = ref<string | null>(null);

const info = computed(() => modalidadeInfo(modalidade.value));
const lista = computed<LiderJogador[]>(() => dados.value?.[modalidade.value] ?? []);
const titulos = computed(() => titulosDisponiveis(lista.value));
const paises = computed(() => paisesDisponiveis(lista.value));
const resumo = computed(() => resumoLeaderboard(lista.value));
const filtrados = computed(() => ordenarLideres(filtrarLideres(lista.value, busca.value, titulo.value, pais.value), ordem.value));
const linhasStats = computed(() => linhasEstatisticas(stats.value));

function mensagem(err: unknown, padrao: string): string {
  return err instanceof ApiError ? err.message : padrao;
}

async function carregar() {
  carregando.value = true;
  erro.value = null;
  try {
    dados.value = await fetchLeaderboards();
  } catch (err) {
    dados.value = null;
    erro.value = mensagem(err, "Não foi possível carregar a classificação.");
  } finally {
    carregando.value = false;
  }
}

function trocarModalidade(key: ModalidadeKey) {
  modalidade.value = key;
  titulo.value = "";
  pais.value = "";
}

async function abrirJogador(username: string) {
  const nome = username.trim();
  if (!nome) {
    erroJogador.value = "Digite um nome de usuário para buscar.";
    jogador.value = null;
    return;
  }
  buscaJogador.value = nome;
  carregandoJogador.value = true;
  erroJogador.value = null;
  try {
    const [perfil, estatisticas] = await Promise.all([
      fetchJogador(nome),
      fetchEstatisticas(nome).catch(() => null),
    ]);
    jogador.value = perfil;
    stats.value = estatisticas;
  } catch (err) {
    jogador.value = null;
    stats.value = null;
    erroJogador.value = mensagem(err, "Não foi possível carregar o jogador.");
  } finally {
    carregandoJogador.value = false;
  }
}

function alternar(j: { username: string; title?: string }) {
  favoritos.value = alternarFavorito(favoritos.value, j);
}

function posicaoAtual(username: string): number | null {
  const j = lista.value.find((x) => x.username.toLowerCase() === username.toLowerCase());
  return j ? j.rank : null;
}

onMounted(() => {
  void carregar();
});
</script>

<template>
  <div class="app-shell">
    <header class="hero">
      <div class="hero-inner">
        <div class="brand">
          <span class="logo" aria-hidden="true">♚</span>
          <div>
            <h1>Chess.com Leaderboards</h1>
            <p class="subtitle">Classificação global do Chess.com por modalidade, busca de jogadores e favoritos</p>
          </div>
        </div>
        <div class="hero-stats" aria-label="Resumo">
          <span>{{ info.icon }} {{ info.label }}</span>
          <span>★ {{ favoritos.length }} favorito{{ favoritos.length === 1 ? "" : "s" }}</span>
          <span v-if="resumo.lider">Líder: {{ formatarNumero(resumo.lider) }}</span>
        </div>
      </div>
    </header>

    <main class="layout">
      <section class="panel" aria-labelledby="titulo-classificacao">
        <div class="panel-head">
          <h2 id="titulo-classificacao">Top 50 · {{ info.label }}</h2>
          <span class="muted small">{{ info.descricao }}</span>
        </div>

        <div class="tabs" role="tablist" aria-label="Modalidade">
          <button
            v-for="m in MODALIDADES"
            :key="m.key"
            type="button"
            role="tab"
            class="tab"
            :class="{ active: modalidade === m.key }"
            :aria-selected="modalidade === m.key"
            :data-modalidade="m.key"
            @click="trocarModalidade(m.key)"
          >
            <span aria-hidden="true">{{ m.icon }}</span> {{ m.label }}
          </button>
        </div>

        <div class="filters">
          <div class="field">
            <label for="busca-lista">Buscar na classificação</label>
            <input id="busca-lista" v-model="busca" type="search" placeholder="Usuário ou nome" />
          </div>
          <div class="field">
            <label for="filtro-titulo">Título</label>
            <select id="filtro-titulo" v-model="titulo">
              <option value="">Todos</option>
              <option v-for="t in titulos" :key="t" :value="t">{{ t }}</option>
              <option value="sem-titulo">Sem título</option>
            </select>
          </div>
          <div class="field">
            <label for="filtro-pais">País</label>
            <select id="filtro-pais" v-model="pais">
              <option value="">Todos</option>
              <option v-for="p in paises" :key="p" :value="p">{{ bandeira("https://api.chess.com/pub/country/" + p) }} {{ p }}</option>
            </select>
          </div>
          <div class="field">
            <label for="ordem-lista">Ordenar por</label>
            <select id="ordem-lista" v-model="ordem">
              <option value="rank">Posição</option>
              <option value="vitorias">Mais vitórias</option>
              <option value="partidas">Mais partidas</option>
              <option value="nome">Usuário (A–Z)</option>
            </select>
          </div>
        </div>

        <StatePanel v-if="carregando" kind="loading" message="Carregando classificação do Chess.com…" />
        <StatePanel v-else-if="erro" kind="error" :message="erro" @retry="carregar" />
        <StatePanel v-else-if="!filtrados.length" kind="empty" message="Nenhum jogador encontrado com esses filtros." />
        <template v-else>
          <p class="result-count muted small" aria-live="polite">
            {{ filtrados.length }} de {{ lista.length }} jogadores · média {{ resumo.media ?? "—" }} · corte
            {{ resumo.corte ?? "—" }} · {{ resumo.titulados }} titulados · {{ resumo.paises }} países
          </p>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th scope="col">#</th>
                  <th scope="col">Jogador</th>
                  <th scope="col">País</th>
                  <th scope="col" class="num">Rating</th>
                  <th scope="col" class="num">Tendência</th>
                  <th scope="col" class="num">V–D–E</th>
                  <th scope="col" class="num">Aprov.</th>
                  <th scope="col"><span class="sr-only">Favorito</span></th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="j in filtrados" :key="j.player_id" class="linha-jogador">
                  <td class="pos" :class="{ podio: j.rank <= 3 }">{{ j.rank }}</td>
                  <td>
                    <div class="jogador-cel">
                      <span class="avatar" aria-hidden="true">{{ iniciais(j.username) }}</span>
                      <span>
                        <button type="button" class="link-jogador" @click="abrirJogador(j.username)">
                          <span v-if="j.title" class="title-badge">{{ j.title }}</span>{{ j.username }}
                        </button>
                        <span v-if="nomeExibicao(j) !== j.username" class="muted small nome-real">{{ nomeExibicao(j) }}</span>
                      </span>
                    </div>
                  </td>
                  <td><span :title="codigoPais(j.country)">{{ bandeira(j.country) }} {{ codigoPais(j.country) }}</span></td>
                  <td class="num rating">{{ formatarNumero(j.score) }}</td>
                  <td class="num" :class="{ up: (j.trend_rank?.direction ?? 0) > 0, down: (j.trend_rank?.direction ?? 0) < 0 }">
                    {{ textoTendencia(j.trend_rank) }}
                  </td>
                  <td class="num small nowrap">{{ j.win_count ?? 0 }}–{{ j.loss_count ?? 0 }}–{{ j.draw_count ?? 0 }}</td>
                  <td class="num">{{ aproveitamento(j) ?? "—" }}<span v-if="aproveitamento(j) !== null">%</span></td>
                  <td class="acoes">
                    <button
                      type="button"
                      class="icon-btn"
                      :class="{ ativo: ehFavorito(favoritos, j.username) }"
                      :aria-pressed="ehFavorito(favoritos, j.username)"
                      :aria-label="(ehFavorito(favoritos, j.username) ? 'Remover ' : 'Favoritar ') + j.username"
                      @click="alternar(j)"
                    >
                      {{ ehFavorito(favoritos, j.username) ? "★" : "☆" }}
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </template>
      </section>

      <div class="side-col">
        <section class="panel" aria-labelledby="titulo-jogador">
          <h2 id="titulo-jogador">Buscar jogador</h2>
          <form class="inline-form" @submit.prevent="abrirJogador(buscaJogador)">
            <label class="sr-only" for="jogador-busca">Nome de usuário no Chess.com</label>
            <input id="jogador-busca" v-model="buscaJogador" type="search" placeholder="Ex.: hikaru" />
            <button type="submit" class="btn btn-primary">Buscar</button>
          </form>
          <StatePanel v-if="carregandoJogador" kind="loading" message="Buscando jogador…" />
          <StatePanel v-else-if="erroJogador" kind="error" :message="erroJogador" @retry="abrirJogador(buscaJogador)" />
          <article v-else-if="jogador" class="perfil" data-testid="perfil">
            <div class="perfil-head">
              <div class="perfil-id">
                <span class="avatar avatar-lg" aria-hidden="true">{{ iniciais(jogador.username) }}</span>
                <div>
                  <h3><span v-if="jogador.title" class="title-badge">{{ jogador.title }}</span>{{ jogador.username }}</h3>
                  <p class="muted small">
                    <span v-if="jogador.name">{{ jogador.name }} · </span>
                    {{ bandeira(jogador.country) }} {{ codigoPais(jogador.country) }}
                    <span v-if="jogador.location"> · {{ jogador.location }}</span>
                  </p>
                </div>
              </div>
              <button type="button" class="btn" :aria-pressed="ehFavorito(favoritos, jogador.username)" @click="alternar(jogador)">
                {{ ehFavorito(favoritos, jogador.username) ? "★ Favorito" : "☆ Favoritar" }}
              </button>
            </div>
            <dl class="perfil-stats">
              <div><dt>Seguidores</dt><dd>{{ formatarNumero(jogador.followers ?? 0) }}</dd></div>
              <div><dt>Liga</dt><dd>{{ jogador.league ?? "—" }}</dd></div>
              <div><dt>FIDE</dt><dd>{{ stats?.fide ?? "—" }}</dd></div>
              <div><dt>Membro desde</dt><dd>{{ formatarDataUnix(jogador.joined) }}</dd></div>
              <div><dt>Visto por último</dt><dd>{{ formatarDataUnix(jogador.last_online) }}</dd></div>
              <div><dt>Posição em {{ info.label }}</dt><dd>{{ posicaoAtual(jogador.username) ? "#" + posicaoAtual(jogador.username) : "Fora do top 50" }}</dd></div>
            </dl>
            <table v-if="stats" class="stats-table">
              <thead>
                <tr>
                  <th scope="col">Modalidade</th>
                  <th scope="col" class="num">Atual</th>
                  <th scope="col" class="num">Melhor</th>
                  <th scope="col" class="num">V–D–E</th>
                  <th scope="col" class="num">Aprov.</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="l in linhasStats" :key="l.key">
                  <th scope="row">{{ l.label }}</th>
                  <td class="num">{{ l.atual ?? "—" }}</td>
                  <td class="num">{{ l.melhor ?? "—" }}</td>
                  <td class="num small">{{ l.vitorias }}–{{ l.derrotas }}–{{ l.empates }}</td>
                  <td class="num">{{ l.aproveitamento ?? "—" }}<span v-if="l.aproveitamento !== null">%</span></td>
                </tr>
              </tbody>
            </table>
            <p v-else class="muted small">Estatísticas indisponíveis para este jogador.</p>
            <p v-if="stats?.tactics?.highest" class="muted small">
              Melhor rating em táticas: {{ stats.tactics.highest.rating }}
              <span v-if="stats.puzzle_rush?.best"> · Puzzle Rush: {{ stats.puzzle_rush.best.score }}</span>
            </p>
            <a class="external" :href="'https://www.chess.com/member/' + jogador.username" target="_blank" rel="noopener">Ver no Chess.com ↗</a>
          </article>
          <p v-else class="muted small hint">Clique em um jogador da classificação ou digite um nome de usuário.</p>
        </section>

        <section class="panel" aria-labelledby="titulo-favoritos">
          <div class="panel-head">
            <h2 id="titulo-favoritos">Jogadores favoritos</h2>
            <button v-if="favoritos.length" type="button" class="btn small-btn" @click="favoritos = []">Limpar</button>
          </div>
          <StatePanel v-if="!favoritos.length" kind="empty" message="Nenhum favorito ainda. Toque na estrela de um jogador." />
          <ul v-else class="favoritos">
            <li v-for="f in favoritos" :key="f.username">
              <button type="button" class="link-jogador" @click="abrirJogador(f.username)">
                <span v-if="f.title" class="title-badge">{{ f.title }}</span>{{ f.username }}
              </button>
              <span class="muted small">
                {{ posicaoAtual(f.username) ? "#" + posicaoAtual(f.username) + " em " + info.label : "fora do top 50 em " + info.label }}
              </span>
              <button type="button" class="icon-btn" :aria-label="'Remover ' + f.username + ' dos favoritos'" @click="alternar(f)">✕</button>
            </li>
          </ul>
        </section>
      </div>
    </main>

    <footer class="rodape">
      <p>Dados públicos da <a href="https://www.chess.com/news/view/published-data-api" target="_blank" rel="noopener">API pública do Chess.com</a> · sem chave de API</p>
    </footer>
  </div>
</template>
