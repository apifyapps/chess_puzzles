// Puzzle data and answer checking, ported from public/javascripts/app.js
// with the same behaviour. No DOM here, so it is tested directly with node:test.

/** The APIfy "Chess puzzles: mate in one" API the app has always used. */
export const DEFAULT_PUZZLES_URL = 'http://apify.heroku.com/api/chess_puzzles_one.json';

export interface Puzzle {
  /** Piece placement part of a FEN, e.g. "6k1/5ppp/8/8/8/8/5PPP/R5K1". */
  fen: string;
  instructions: string;
  /** The mating move, e.g. "Ra8". */
  solution: string;
}

/** The URL with "callback=?" appended, which jQuery fills in for JSONP. */
export function jsonpUrl(url: string): string {
  if (/[?&]callback=/.test(url)) return url;
  return `${url}${url.includes('?') ? '&' : '?'}callback=?`;
}

/**
 * Reads the API's payload: APIfy sends the list of puzzles as a JSON-encoded
 * string. As before, the first "x" (capture mark) is taken out of each
 * solution ("tempfix" in the old app.js).
 */
export function parsePuzzles(payload: string): Puzzle[] {
  const puzzles = JSON.parse(payload) as Puzzle[];
  for (const puzzle of puzzles) {
    puzzle.solution = puzzle.solution.replace('x', '');
  }
  return puzzles;
}

/** A number from 1 to maxValue, as getRandomNumber did. */
export function getRandomNumber(maxValue: number, random: () => number = Math.random): number {
  return Math.floor(random() * maxValue) + 1;
}

/**
 * Whether the move reported by the board (piece letter, uppercase for white
 * and lowercase for black, then the square, e.g. "Qf7" or "qh4") is the
 * solution. Compared without case, as before.
 */
export function isSolution(move: string, solution: string): boolean {
  return move.toLowerCase() === solution.toLowerCase();
}
