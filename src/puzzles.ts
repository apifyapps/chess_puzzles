// Puzzle data and the rules for checking an answer. No DOM here, so it is
// tested directly with node:test.

/** The APIfy "Chess puzzles: mate in one" API, offline since Heroku shut down. */
export const DEFAULT_PUZZLES_URL = 'https://apify.heroku.com/api/chess_puzzles_one.json';

export interface Puzzle {
  /** Piece placement part of a FEN, e.g. "6k1/5ppp/8/8/8/8/5PPP/R5K1". */
  fen: string;
  instructions: string;
  /** The mating move in algebraic notation, e.g. "Qxf7", "e8=Q", "O-O". */
  solution: string;
}

export type Colour = 'w' | 'b';
export type PieceLetter = 'K' | 'Q' | 'R' | 'B' | 'N' | 'P';

/** A move made on the board: which piece went to which square. */
export interface BoardMove {
  colour: Colour;
  piece: PieceLetter;
  /** Destination square, e.g. "f7". */
  to: string;
}

/** The URL with "callback=?" appended, which jQuery fills in for JSONP. */
export function jsonpUrl(url: string): string {
  if (/[?&]callback=/.test(url)) return url;
  return `${url}${url.includes('?') ? '&' : '?'}callback=?`;
}

/**
 * Reads the API's payload. APIfy sent the list as a JSON-encoded string, so
 * both a string and an already-parsed list are accepted. Entries without a
 * FEN or a solution are skipped.
 */
export function parsePuzzles(payload: unknown): Puzzle[] {
  const data: unknown = typeof payload === 'string' ? JSON.parse(payload) : payload;
  if (!Array.isArray(data)) {
    throw new TypeError('Expected a list of puzzles');
  }
  const puzzles: Puzzle[] = [];
  for (const entry of data) {
    if (typeof entry !== 'object' || entry === null) continue;
    const { fen, instructions, solution } = entry as Record<string, unknown>;
    if (typeof fen !== 'string' || typeof solution !== 'string') continue;
    puzzles.push({
      fen: fen.trim().split(/\s+/)[0] ?? '',
      instructions: typeof instructions === 'string' ? instructions.trim() : '',
      solution: solution.trim(),
    });
  }
  return puzzles;
}

export function previousPuzzleNumber(current: number): number | null {
  return current > 1 ? current - 1 : null;
}

export function nextPuzzleNumber(current: number, count: number): number | null {
  return current < count ? current + 1 : null;
}

export function randomPuzzleNumber(count: number, random: () => number = Math.random): number {
  return Math.floor(random() * count) + 1;
}

interface Target {
  piece: PieceLetter;
  /** Destination square; for castling only the file is known up front. */
  to: string;
}

/**
 * Reads the destination and piece out of a move in algebraic notation,
 * ignoring captures, check and mate marks, disambiguation and promotion.
 * Returns null when it isn't a move it can read.
 */
export function parseSolution(solution: string, colour: Colour): Target | null {
  const san = solution.replace(/[+#!?]/g, '').trim();
  const backRank = colour === 'w' ? '1' : '8';
  if (/^(O-O-O|0-0-0)$/i.test(san)) return { piece: 'K', to: `c${backRank}` };
  if (/^(O-O|0-0)$/i.test(san)) return { piece: 'K', to: `g${backRank}` };

  const match = /^([KQRBN])?[a-h]?[1-8]?x?([a-h][1-8])(?:=?[QRBN])?$/.exec(san);
  if (!match) return null;
  const [, piece, to] = match;
  return { piece: (piece ?? 'P') as PieceLetter, to: to! };
}

/**
 * Whether the move made on the board is the puzzle's solution. Pawn moves
 * ("g7", "exd5") and promotions ("e8=Q") match the pawn reaching that square.
 */
export function isSolution(move: BoardMove, solution: string): boolean {
  const target = parseSolution(solution, move.colour);
  return target !== null && target.piece === move.piece && target.to === move.to;
}
