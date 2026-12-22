import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DEFAULT_PUZZLES_URL, getRandomNumber, isSolution, jsonpUrl, parsePuzzles } from '../src/puzzles.ts';

test('the default source is the APIfy API, asked for as JSONP', () => {
  assert.equal(jsonpUrl(DEFAULT_PUZZLES_URL), 'http://apify.heroku.com/api/chess_puzzles_one.json?callback=?');
  assert.equal(jsonpUrl('/mock/p.json?x=1'), '/mock/p.json?x=1&callback=?');
  assert.equal(jsonpUrl('/p.json?callback=?'), '/p.json?callback=?');
});

test('parsePuzzles reads the JSON-encoded string APIfy sends', () => {
  const list = [{ fen: '6k1/5ppp/8/8/8/8/5PPP/R5K1', instructions: 'White', solution: 'Ra8' }];
  assert.deepEqual(parsePuzzles(JSON.stringify(list)), list);
});

test('parsePuzzles takes the first "x" out of each solution, as before', () => {
  const [puzzle] = parsePuzzles(JSON.stringify([{ fen: '8/8/8/8/8/8/8/8', instructions: '', solution: 'Qxf7' }]));
  assert.equal(puzzle!.solution, 'Qf7');
});

test('getRandomNumber returns 1 to maxValue', () => {
  assert.equal(getRandomNumber(10, () => 0), 1);
  assert.equal(getRandomNumber(10, () => 0.999), 10);
});

test('isSolution compares the board move and the solution without case', () => {
  assert.ok(isSolution('Qf7', 'Qf7'));
  assert.ok(isSolution('qh4', 'Qh4'));
  assert.ok(!isSolution('Qf6', 'Qf7'));
});

test('known limitation kept as before: a pawn move is reported with its letter', () => {
  // Suggested fix in the PR description; behaviour is unchanged here.
  assert.ok(!isSolution('Pg7', 'g7'));
});
