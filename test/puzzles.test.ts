import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  DEFAULT_PUZZLES_URL,
  isSolution,
  jsonpUrl,
  nextPuzzleNumber,
  parsePuzzles,
  parseSolution,
  previousPuzzleNumber,
  randomPuzzleNumber,
} from '../src/puzzles.ts';

test('jsonpUrl asks jQuery for a JSONP callback', () => {
  assert.equal(jsonpUrl(DEFAULT_PUZZLES_URL), `${DEFAULT_PUZZLES_URL}?callback=?`);
  assert.equal(jsonpUrl('/mock/p.json?x=1'), '/mock/p.json?x=1&callback=?');
  assert.equal(jsonpUrl('/p.json?callback=?'), '/p.json?callback=?');
});

test('parsePuzzles reads APIfy payloads sent as a JSON string or a list', () => {
  const list = [{ fen: '6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1', instructions: ' White ', solution: 'Ra8 ' }];
  const expected = [{ fen: '6k1/5ppp/8/8/8/8/5PPP/R5K1', instructions: 'White', solution: 'Ra8' }];
  assert.deepEqual(parsePuzzles(JSON.stringify(list)), expected);
  assert.deepEqual(parsePuzzles(list), expected);
});

test('parsePuzzles skips broken entries and rejects non-lists', () => {
  assert.deepEqual(parsePuzzles([null, { fen: 'x' }, { solution: 'Ra8' }]), []);
  assert.throws(() => parsePuzzles({ fen: 'x' }), TypeError);
  assert.throws(() => parsePuzzles('not json'), SyntaxError);
});

test('puzzle numbers stay between 1 and the puzzle count', () => {
  assert.equal(previousPuzzleNumber(1), null);
  assert.equal(previousPuzzleNumber(5), 4);
  assert.equal(nextPuzzleNumber(5, 5), null);
  assert.equal(nextPuzzleNumber(4, 5), 5);
  assert.equal(randomPuzzleNumber(10, () => 0), 1);
  assert.equal(randomPuzzleNumber(10, () => 0.999), 10);
});

test('parseSolution reads piece and destination from algebraic notation', () => {
  assert.deepEqual(parseSolution('Qxf7#', 'w'), { piece: 'Q', to: 'f7' });
  assert.deepEqual(parseSolution('Rae1+', 'w'), { piece: 'R', to: 'e1' });
  assert.deepEqual(parseSolution('exd6', 'w'), { piece: 'P', to: 'd6' });
  assert.deepEqual(parseSolution('e8=Q#', 'w'), { piece: 'P', to: 'e8' });
  assert.deepEqual(parseSolution('O-O', 'w'), { piece: 'K', to: 'g1' });
  assert.deepEqual(parseSolution('O-O-O#', 'b'), { piece: 'K', to: 'c8' });
  assert.equal(parseSolution('resigns', 'w'), null);
});

test('isSolution matches the move made on the board', () => {
  assert.ok(isSolution({ colour: 'w', piece: 'Q', to: 'f7' }, 'Qxf7'));
  assert.ok(isSolution({ colour: 'b', piece: 'Q', to: 'h4' }, 'Qh4'));
  // A pawn mate used to be unsolvable: the board reported "Pg7".
  assert.ok(isSolution({ colour: 'w', piece: 'P', to: 'g7' }, 'g7'));
  assert.ok(isSolution({ colour: 'w', piece: 'P', to: 'e8' }, 'e8=Q'));
  assert.ok(isSolution({ colour: 'w', piece: 'K', to: 'g1' }, 'O-O'));
  assert.ok(!isSolution({ colour: 'w', piece: 'Q', to: 'f6' }, 'Qxf7'));
  assert.ok(!isSolution({ colour: 'w', piece: 'B', to: 'f7' }, 'Qxf7'));
  // "b" is a file, not a bishop.
  assert.ok(!isSolution({ colour: 'w', piece: 'B', to: 'c6' }, 'bxc6'));
});
