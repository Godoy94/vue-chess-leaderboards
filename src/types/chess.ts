export type ModalidadeKey = "live_blitz" | "live_rapid" | "live_bullet" | "daily";

export interface ModalidadeInfo {
  key: ModalidadeKey;
  label: string;
  icon: string;
  descricao: string;
  statsKey: "chess_blitz" | "chess_rapid" | "chess_bullet" | "chess_daily";
}

export interface Tendencia {
  direction: number;
  delta: number;
}

export interface LiderJogador {
  player_id: number;
  username: string;
  score: number;
  rank: number;
  title?: string;
  name?: string;
  country?: string;
  avatar?: string;
  status?: string;
  trend_rank?: Tendencia;
  trend_score?: Tendencia;
  win_count?: number;
  loss_count?: number;
  draw_count?: number;
}

export type Leaderboards = Partial<Record<string, LiderJogador[]>>;

export interface Jogador {
  username: string;
  player_id?: number;
  name?: string;
  title?: string;
  avatar?: string;
  followers?: number;
  country?: string;
  location?: string;
  joined?: number;
  last_online?: number;
  status?: string;
  league?: string;
  is_streamer?: boolean;
  url?: string;
}

export interface EstatisticaModalidade {
  last?: { rating: number; date?: number; rd?: number };
  best?: { rating: number; date?: number };
  record?: { win: number; loss: number; draw: number };
}

export interface Estatisticas {
  chess_blitz?: EstatisticaModalidade;
  chess_rapid?: EstatisticaModalidade;
  chess_bullet?: EstatisticaModalidade;
  chess_daily?: EstatisticaModalidade;
  fide?: number;
  tactics?: { highest?: { rating: number }; lowest?: { rating: number } };
  puzzle_rush?: { best?: { score: number } };
}

export interface Favorito {
  username: string;
  title?: string;
}
