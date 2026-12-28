import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError, fetchEstatisticas, fetchJogador, fetchLeaderboards } from "./chessApi";
import { hikaru, hikaruStats, leaderboards } from "../test/fixtures";

function mockFetch(body: unknown, status = 200) {
  const fn = vi.fn().mockResolvedValue({ ok: status >= 200 && status < 300, status, json: async () => body });
  vi.stubGlobal("fetch", fn);
  return fn;
}

afterEach(() => vi.unstubAllGlobals());

describe("serviço da API do Chess.com", () => {
  it("busca a classificação", async () => {
    const fn = mockFetch(leaderboards);
    const dados = await fetchLeaderboards();
    expect(dados.live_blitz).toHaveLength(4);
    expect(fn.mock.calls[0][0]).toBe("https://api.chess.com/pub/leaderboards");
  });

  it("falha com formato inesperado na classificação", async () => {
    mockFetch({ foo: 1 });
    await expect(fetchLeaderboards()).rejects.toThrow("Formato inesperado");
  });

  it("busca jogador em minúsculas", async () => {
    const fn = mockFetch(hikaru);
    expect((await fetchJogador(" Hikaru ")).username).toBe("hikaru");
    expect(fn.mock.calls[0][0]).toBe("https://api.chess.com/pub/player/hikaru");
  });

  it("rejeita nome vazio", async () => {
    const fn = mockFetch({});
    await expect(fetchJogador(" ")).rejects.toThrow("Informe um nome");
    expect(fn).not.toHaveBeenCalled();
  });

  it("traduz 404 de jogador", async () => {
    mockFetch({}, 404);
    await expect(fetchJogador("ninguem")).rejects.toThrow("não encontrado");
  });

  it("traduz 429", async () => {
    mockFetch({}, 429);
    await expect(fetchLeaderboards()).rejects.toThrow("limitou");
  });

  it("informa outros erros HTTP", async () => {
    mockFetch({}, 503);
    await expect(fetchLeaderboards()).rejects.toBeInstanceOf(ApiError);
  });

  it("informa falha de conexão", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("offline")));
    await expect(fetchLeaderboards()).rejects.toThrow("Sem conexão");
  });

  it("informa JSON inválido", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => { throw new Error("x"); } }));
    await expect(fetchLeaderboards()).rejects.toThrow("JSON válido");
  });

  it("falha com perfil em formato inesperado", async () => {
    mockFetch({});
    await expect(fetchJogador("abc")).rejects.toThrow("Formato inesperado no perfil");
  });

  it("busca estatísticas", async () => {
    const fn = mockFetch(hikaruStats);
    expect((await fetchEstatisticas("hikaru")).fide).toBe(2814);
    expect(fn.mock.calls[0][0]).toBe("https://api.chess.com/pub/player/hikaru/stats");
  });

  it("falha com estatísticas em formato inesperado", async () => {
    mockFetch(null);
    await expect(fetchEstatisticas("hikaru")).rejects.toThrow("Formato inesperado nas estatísticas");
  });
});
