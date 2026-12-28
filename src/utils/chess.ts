import type { Estatisticas, Favorito, LiderJogador, ModalidadeInfo, ModalidadeKey } from "../types/chess";

export const MODALIDADES: ModalidadeInfo[] = [
  { key: "live_blitz", label: "Blitz", icon: "🔥", descricao: "Partidas ao vivo de 3 a 10 minutos", statsKey: "chess_blitz" },
  { key: "live_rapid", label: "Rápidas", icon: "⏱️", descricao: "Partidas ao vivo com mais de 10 minutos", statsKey: "chess_rapid" },
  { key: "live_bullet", label: "Bullet", icon: "⚡", descricao: "Partidas ao vivo com menos de 3 minutos", statsKey: "chess_bullet" },
  { key: "daily", label: "Diárias", icon: "📅", descricao: "Partidas por correspondência", statsKey: "chess_daily" },
];

export function modalidadeInfo(key: ModalidadeKey): ModalidadeInfo {
  return MODALIDADES.find((m) => m.key === key) ?? MODALIDADES[0];
}

export function normalizar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}

export function codigoPais(country?: string): string {
  if (!country) return "";
  const partes = country.split("/").filter(Boolean);
  return (partes[partes.length - 1] ?? "").toUpperCase();
}

export function bandeira(country?: string): string {
  const codigo = codigoPais(country);
  if (!/^[A-Z]{2}$/.test(codigo)) return "🏳️";
  return String.fromCodePoint(...[...codigo].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65));
}

export function nomeExibicao(j: { name?: string; username: string }): string {
  const nome = j.name?.trim();
  return nome && !/^\(.*\)$/.test(nome) ? nome : j.username;
}

export function totalPartidas(j: LiderJogador): number {
  return (j.win_count ?? 0) + (j.loss_count ?? 0) + (j.draw_count ?? 0);
}

export function aproveitamento(j: { win_count?: number; loss_count?: number; draw_count?: number }): number | null {
  const total = (j.win_count ?? 0) + (j.loss_count ?? 0) + (j.draw_count ?? 0);
  if (!total) return null;
  return Math.round((((j.win_count ?? 0) + (j.draw_count ?? 0) / 2) / total) * 100);
}

export function filtrarLideres(lista: LiderJogador[], busca: string, titulo: string, pais: string): LiderJogador[] {
  const termo = normalizar(busca);
  return lista.filter((j) => {
    const casaBusca =
      !termo || normalizar(j.username).includes(termo) || normalizar(j.name ?? "").includes(termo);
    const casaTitulo =
      !titulo || (titulo === "sem-titulo" ? !j.title : j.title === titulo);
    const casaPais = !pais || codigoPais(j.country) === pais;
    return casaBusca && casaTitulo && casaPais;
  });
}

export type OrdemLideres = "rank" | "vitorias" | "partidas" | "nome";

export function ordenarLideres(lista: LiderJogador[], ordem: OrdemLideres): LiderJogador[] {
  if (ordem === "vitorias") return [...lista].sort((a, b) => (b.win_count ?? 0) - (a.win_count ?? 0) || a.rank - b.rank);
  if (ordem === "partidas") return [...lista].sort((a, b) => totalPartidas(b) - totalPartidas(a) || a.rank - b.rank);
  if (ordem === "nome") return [...lista].sort((a, b) => a.username.localeCompare(b.username, "pt-BR"));
  return [...lista].sort((a, b) => a.rank - b.rank);
}

export function titulosDisponiveis(lista: LiderJogador[]): string[] {
  const set = new Set<string>();
  for (const j of lista) if (j.title) set.add(j.title);
  return [...set].sort();
}

export function paisesDisponiveis(lista: LiderJogador[]): string[] {
  const set = new Set<string>();
  for (const j of lista) {
    const c = codigoPais(j.country);
    if (c) set.add(c);
  }
  return [...set].sort();
}

export function textoTendencia(t?: { direction: number; delta: number }): string {
  if (!t || !t.delta || t.direction === 0) return "= 0";
  return t.direction > 0 ? `▲ ${t.delta}` : `▼ ${t.delta}`;
}

export function formatarNumero(valor: number): string {
  return new Intl.NumberFormat("pt-BR").format(valor);
}

export function formatarDataUnix(segundos?: number): string {
  if (!segundos) return "—";
  return new Intl.DateTimeFormat("pt-BR", { dateStyle: "medium" }).format(new Date(segundos * 1000));
}

export function iniciais(username: string): string {
  return username.replace(/[^\p{L}\p{N}]/gu, "").slice(0, 2).toUpperCase() || "?";
}

export interface LinhaStats {
  key: ModalidadeKey;
  label: string;
  atual: number | null;
  melhor: number | null;
  vitorias: number;
  derrotas: number;
  empates: number;
  aproveitamento: number | null;
}

export function linhasEstatisticas(stats: Estatisticas | null): LinhaStats[] {
  return MODALIDADES.map((m) => {
    const e = stats?.[m.statsKey];
    const rec = e?.record;
    return {
      key: m.key,
      label: m.label,
      atual: e?.last?.rating ?? null,
      melhor: e?.best?.rating ?? null,
      vitorias: rec?.win ?? 0,
      derrotas: rec?.loss ?? 0,
      empates: rec?.draw ?? 0,
      aproveitamento: rec ? aproveitamento({ win_count: rec.win, loss_count: rec.loss, draw_count: rec.draw }) : null,
    };
  });
}

export function alternarFavorito(lista: Favorito[], jogador: Favorito): Favorito[] {
  const id = jogador.username.toLowerCase();
  if (lista.some((f) => f.username.toLowerCase() === id)) {
    return lista.filter((f) => f.username.toLowerCase() !== id);
  }
  return [...lista, { username: jogador.username, title: jogador.title }];
}

export function ehFavorito(lista: Favorito[], username: string): boolean {
  return lista.some((f) => f.username.toLowerCase() === username.toLowerCase());
}

export function resumoLeaderboard(lista: LiderJogador[]) {
  if (!lista.length) return { lider: null, media: null, corte: null, titulados: 0, paises: 0 };
  const soma = lista.reduce((acc, j) => acc + j.score, 0);
  return {
    lider: lista[0].score,
    media: Math.round(soma / lista.length),
    corte: lista[lista.length - 1].score,
    titulados: lista.filter((j) => !!j.title).length,
    paises: paisesDisponiveis(lista).length,
  };
}
