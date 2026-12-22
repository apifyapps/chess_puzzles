// The mock puzzles stand in for the offline APIfy source, so check that each
// one is a legal position whose solution is checkmate, and that the app can
// accept it (a piece move to an empty square, which the board reports as
// piece letter + square).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { Chess } from 'chess.js';
import { isSolution, parsePuzzles } from '../src/puzzles.ts';

const raw = readFileSync(new URL('../mock/chess_puzzles_one.json', import.meta.url), 'utf8');
const puzzles = parsePuzzles(raw);

test('the mock file has puzzles', () => {
  assert.ok(puzzles.length >= 10);
});

for (const [index, puzzle] of puzzles.entries()) {
  test(`mock puzzle ${index + 1} (${puzzle.solution}) is mate in one and solvable in the app`, () => {
    const side = /^black/i.test(puzzle.instructions) ? 'b' : 'w';
    const game = new Chess(`${puzzle.fen} ${side} - - 0 1`);
    const move = game.move(puzzle.solution);
    assert.ok(game.isCheckmate(), `${puzzle.solution} mates`);
    assert.ok(!move.captured, 'not a capture');
    const letter = side === 'w' ? move.piece.toUpperCase() : move.piece;
    assert.ok(isSolution(`${letter}${move.to}`, puzzle.solution), 'the board move matches');
  });
}
