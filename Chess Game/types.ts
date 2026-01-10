
export type Color = 'w' | 'b';
export type PieceSymbol = 'p' | 'n' | 'b' | 'r' | 'q' | 'k';

export interface Piece {
  type: PieceSymbol;
  color: Color;
}

export interface Square {
  file: number; // 0-7
  rank: number; // 0-7
}

export interface Move {
  from: string; // e.g., 'e2'
  to: string;   // e.g., 'e4'
  promotion?: string;
}

export interface GameState {
  fen: string;
  isGameOver: boolean;
  winner: Color | 'draw' | null;
  turn: Color;
  history: string[];
  lastMove: Move | null;
}
