import { describe, expect, it } from "vitest";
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
  totalPartidas,
} from "./chess";
import { hikaruStats, leaderboards } from "../test/fixtures";

const blitz = leaderboards.live_blitz!;

describe("utilitários do Chess.com Leaderboards", () => {
  it("lista as quatro modalidades", () => {
    expect(MODALIDADES.map((m) => m.key)).toEqual(["live_blitz", "live_rapid", "live_bullet", "daily"]);
  });

  it("retorna a modalidade e usa blitz como padrão", () => {
    expect(modalidadeInfo("daily").label).toBe("Diárias");
    expect(modalidadeInfo("x" as never).key).toBe("live_blitz");
  });

  it("extrai o código do país e monta a bandeira", () => {
    expect(codigoPais("https://api.chess.com/pub/country/BR")).toBe("BR");
    expect(codigoPais(undefined)).toBe("");
    expect(bandeira("https://api.chess.com/pub/country/BR")).toBe("🇧🇷");
    expect(bandeira(undefined)).toBe("🏳️");
    expect(bandeira("https://api.chess.com/pub/country/XX1")).toBe("🏳️");
  });

  it("escolhe o nome de exibição ignorando marcadores entre parênteses", () => {
    expect(nomeExibicao(blitz[0])).toBe("Nihal Sarin");
    expect(nomeExibicao(blitz[3])).toBe("semtitulo");
  });

  it("calcula partidas e aproveitamento", () => {
    expect(totalPartidas(blitz[2])).toBe(46848);
    expect(aproveitamento({ win_count: 5, loss_count: 5, draw_count: 0 })).toBe(50);
    expect(aproveitamento({ win_count: 0, loss_count: 0, draw_count: 0 })).toBeNull();
  });

  it("filtra por usuário ou nome", () => {
    expect(filtrarLideres(blitz, "hik", "", "").map((j) => j.username)).toEqual(["Hikaru"]);
    expect(filtrarLideres(blitz, "lazavik", "", "")).toHaveLength(1);
  });

  it("filtra por título, sem título e país", () => {
    expect(filtrarLideres(blitz, "", "GM", "")).toHaveLength(3);
    expect(filtrarLideres(blitz, "", "sem-titulo", "")).toHaveLength(1);
    expect(filtrarLideres(blitz, "", "", "BR").map((j) => j.username)).toEqual(["semtitulo"]);
  });

  it("ordena por vitórias, partidas e nome mantendo o rank", () => {
    expect(ordenarLideres(blitz, "vitorias")[0].username).toBe("Hikaru");
    expect(ordenarLideres(blitz, "partidas")[0].username).toBe("Hikaru");
    expect(ordenarLideres(blitz, "nome")[0].username).toBe("DenLaz");
    expect(ordenarLideres([...blitz].reverse(), "rank")[0].rank).toBe(1);
  });

  it("lista títulos e países disponíveis", () => {
    expect(titulosDisponiveis(blitz)).toEqual(["GM"]);
    expect(paisesDisponiveis(blitz)).toEqual(["BR", "BY", "IN", "US"]);
  });

  it("formata tendência, números e datas", () => {
    expect(textoTendencia({ direction: 1, delta: 3 })).toBe("▲ 3");
    expect(textoTendencia({ direction: -1, delta: 2 })).toBe("▼ 2");
    expect(textoTendencia({ direction: 0, delta: 0 })).toBe("= 0");
    expect(textoTendencia(undefined)).toBe("= 0");
    expect(formatarNumero(3413)).toBe("3.413");
    expect(formatarDataUnix(undefined)).toBe("—");
    expect(formatarDataUnix(1389043258)).toMatch(/2014/);
  });

  it("gera iniciais do avatar", () => {
    expect(iniciais("hikaru")).toBe("HI");
    expect(iniciais("_x")).toBe("X");
    expect(iniciais("!!")).toBe("?");
  });

  it("monta as linhas de estatísticas do jogador", () => {
    const linhas = linhasEstatisticas(hikaruStats);
    expect(linhas).toHaveLength(4);
    expect(linhas[0]).toMatchObject({ label: "Blitz", atual: 3383, melhor: 3515 });
    expect(linhasEstatisticas(null)[0].atual).toBeNull();
  });

  it("alterna favoritos ignorando maiúsculas", () => {
    const fav = alternarFavorito([], { username: "Hikaru", title: "GM" });
    expect(ehFavorito(fav, "hikaru")).toBe(true);
    expect(alternarFavorito(fav, { username: "HIKARU" })).toHaveLength(0);
  });

  it("resume a classificação", () => {
    expect(resumoLeaderboard(blitz)).toEqual({ lider: 3413, media: 3365, corte: 3300, titulados: 3, paises: 4 });
    expect(resumoLeaderboard([]).lider).toBeNull();
  });
});
