import type { Estatisticas, Jogador, Leaderboards } from "../types/chess";

export const leaderboards: Leaderboards = {
  live_blitz: [
    { player_id: 1, username: "nihalsarin", score: 3413, rank: 1, title: "GM", name: "Nihal Sarin", country: "https://api.chess.com/pub/country/IN", trend_rank: { direction: 1, delta: 1 }, win_count: 17814, loss_count: 9423, draw_count: 3261 },
    { player_id: 2, username: "DenLaz", score: 3375, rank: 2, title: "GM", name: "Denis Lazavik", country: "https://api.chess.com/pub/country/BY", trend_rank: { direction: 0, delta: 0 }, win_count: 20000, loss_count: 8000, draw_count: 3000 },
    { player_id: 3, username: "Hikaru", score: 3371, rank: 3, title: "GM", name: "Hikaru Nakamura", country: "https://api.chess.com/pub/country/US", trend_rank: { direction: -1, delta: 2 }, win_count: 36785, loss_count: 5622, draw_count: 4441 },
    { player_id: 4, username: "semtitulo", score: 3300, rank: 4, name: "(AFM)", country: "https://api.chess.com/pub/country/BR", win_count: 10, loss_count: 5, draw_count: 1 },
  ],
  live_rapid: [
    { player_id: 5, username: "MagnusCarlsen", score: 2941, rank: 1, title: "GM", name: "Magnus Carlsen", country: "https://api.chess.com/pub/country/NO", win_count: 100, loss_count: 10, draw_count: 30 },
  ],
  live_bullet: [
    { player_id: 6, username: "ArkadiiKhromaev", score: 3602, rank: 1, country: "https://api.chess.com/pub/country/UA", win_count: 0, loss_count: 0, draw_count: 0 },
  ],
  daily: [
    { player_id: 7, username: "SP_ML_MP", score: 2568, rank: 1, name: "(AFM)", country: "https://api.chess.com/pub/country/US", win_count: 5, loss_count: 0, draw_count: 1 },
    { player_id: 8, username: "FormerProdigy", score: 2565, rank: 2, title: "GM", country: "https://api.chess.com/pub/country/US", win_count: 50, loss_count: 10, draw_count: 5 },
  ],
};

export const hikaru: Jogador = {
  username: "hikaru",
  player_id: 15448422,
  name: "Hikaru Nakamura",
  title: "GM",
  followers: 1478569,
  country: "https://api.chess.com/pub/country/US",
  location: "Florida",
  last_online: 1798404563,
  joined: 1389043258,
  status: "premium",
  league: "Legend",
};

export const hikaruStats: Estatisticas = {
  chess_daily: { last: { rating: 2239 }, best: { rating: 2464 }, record: { win: 73, loss: 11, draw: 4 } },
  chess_rapid: { last: { rating: 2838 }, best: { rating: 2927 }, record: { win: 206, loss: 69, draw: 220 } },
  chess_bullet: { last: { rating: 3440 }, best: { rating: 3570 }, record: { win: 17707, loss: 2618, draw: 1210 } },
  chess_blitz: { last: { rating: 3383 }, best: { rating: 3515 }, record: { win: 36785, loss: 5622, draw: 4441 } },
  fide: 2814,
  tactics: { highest: { rating: 2746 } },
  puzzle_rush: { best: { score: 123 } },
};
