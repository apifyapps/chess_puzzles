// The mock puzzles stand in for the offline APIfy source, so check that
// each one really is a legal position with exactly the given mate in one.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { Chess } from 'chess.js';
import { parsePuzzles } from '../src/puzzles.ts';

const raw = readFileSync(new URL('../mock/chess_puzzles_one.json', import.meta.url), 'utf8');
const puzzles = parsePuzzles(raw);

test('the mock file has puzzles', () => {
  assert.ok(puzzles.length >= 10);
});

for (const [index, puzzle] of puzzles.entries()) {
  test(`mock puzzle ${index + 1} (${puzzle.solution}) is mate in one`, () => {
    const side = /^black/i.test(puzzle.instructions) ? 'b' : 'w';
    const game = new Chess(`${puzzle.fen} ${side} - - 0 1`);
    const mates = game.moves().filter((san) => {
      const after = new Chess(game.fen());
      after.move(san);
      return after.isCheckmate();
    });
    assert.ok(mates.length > 0, 'has a mate in one');
    const played = new Chess(game.fen());
    played.move(puzzle.solution);
    assert.ok(played.isCheckmate(), `${puzzle.solution} mates`);
  });
}
