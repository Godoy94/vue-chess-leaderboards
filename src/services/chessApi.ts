import type { Estatisticas, Jogador, Leaderboards } from "../types/chess";

export const CHESS_BASE = "https://api.chess.com/pub";

export class ApiError extends Error {
  readonly status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

function ehAborto(err: unknown): boolean {
  return err instanceof DOMException && err.name === "AbortError";
}

async function getJson(url: string, naoEncontrado: string, signal?: AbortSignal): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch(url, { signal, headers: { Accept: "application/json" } });
  } catch (err) {
    if (ehAborto(err)) throw err;
    throw new ApiError("Sem conexão com o Chess.com. Verifique sua internet e tente novamente.");
  }
  if (response.status === 404) throw new ApiError(naoEncontrado, 404);
  if (response.status === 429) throw new ApiError("O Chess.com limitou as consultas. Aguarde um pouco e tente novamente.", 429);
  if (!response.ok) throw new ApiError(`Erro ${response.status} ao consultar o Chess.com.`, response.status);
  try {
    return await response.json();
  } catch {
    throw new ApiError("A resposta do Chess.com não é um JSON válido.");
  }
}

export async function fetchLeaderboards(signal?: AbortSignal): Promise<Leaderboards> {
  const data = (await getJson(`${CHESS_BASE}/leaderboards`, "Classificação não encontrada.", signal)) as Leaderboards | null;
  if (!data || typeof data !== "object" || !Array.isArray(data.live_blitz)) {
    throw new ApiError("Formato inesperado na classificação do Chess.com.");
  }
  return data;
}

export async function fetchJogador(username: string, signal?: AbortSignal): Promise<Jogador> {
  const nome = username.trim().toLowerCase();
  if (!nome) throw new ApiError("Informe um nome de usuário.");
  const data = (await getJson(
    `${CHESS_BASE}/player/${encodeURIComponent(nome)}`,
    `Jogador "${username.trim()}" não encontrado no Chess.com.`,
    signal,
  )) as Partial<Jogador> | null;
  if (!data || typeof data.username !== "string") throw new ApiError("Formato inesperado no perfil do Chess.com.");
  return data as Jogador;
}

export async function fetchEstatisticas(username: string, signal?: AbortSignal): Promise<Estatisticas> {
  const nome = username.trim().toLowerCase();
  const data = (await getJson(
    `${CHESS_BASE}/player/${encodeURIComponent(nome)}/stats`,
    "Estatísticas não encontradas.",
    signal,
  )) as Estatisticas | null;
  if (!data || typeof data !== "object") throw new ApiError("Formato inesperado nas estatísticas do Chess.com.");
  return data;
}
