import assert from 'node:assert/strict';
import { test } from 'node:test';
import { JSDOM } from 'jsdom';
import { Board, fenToPosition, moveFor, squareName } from '../src/board.ts';
import type { BoardMove } from '../src/puzzles.ts';

function setUp(fen: string) {
  const dom = new JSDOM('<!doctype html><div id="board"></div>');
  const container = dom.window.document.getElementById('board') as unknown as HTMLElement;
  const moves: BoardMove[] = [];
  const board = new Board(container, fen, { onMove: (move) => moves.push(move) });
  return { board, container, moves };
}

test('fenToPosition reads ranks 8 to 1 and files a to h', () => {
  const position = fenToPosition('6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1');
  assert.deepEqual(position[0], [null, null, null, null, null, null, 'bk', null]);
  assert.deepEqual(position[7], ['wr', null, null, null, null, null, 'wk', null]);
  assert.deepEqual(position[3], Array(8).fill(null));
});

test('fenToPosition rejects broken FENs', () => {
  assert.throws(() => fenToPosition('8/8/8'), RangeError);
  assert.throws(() => fenToPosition('9/8/8/8/8/8/8/8'), RangeError);
  assert.throws(() => fenToPosition('x7/8/8/8/8/8/8/8'), RangeError);
});

test('squareName and moveFor', () => {
  assert.equal(squareName(1, 1), 'a1');
  assert.equal(squareName(6, 7), 'f7');
  assert.deepEqual(moveFor('bq', 'h4'), { colour: 'b', piece: 'Q', to: 'h4' });
});

test('Board draws 64 squares with the pieces of the FEN', () => {
  const { board, container } = setUp('6k1/5ppp/8/8/8/8/5PPP/R5K1');
  assert.equal(container.querySelectorAll('#chessBoard .square').length, 64);
  assert.equal(container.querySelectorAll('.draggablePiece').length, 9);
  assert.equal(board.pieceAt('a1'), 'wr');
  assert.equal(board.pieceAt('g8'), 'bk');
  assert.equal(board.pieceAt('e4'), null);
  // a1 sits at the bottom left, h8 at the top right.
  assert.equal(board.square('a1')!.style.top, '315px');
  assert.equal(board.square('h8')!.style.left, '315px');
  assert.equal(board.square('a1')!.id, 'pos11');
});

test('dropping a piece moves it, captures and reports the move', () => {
  const { board, moves } = setUp('r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR');
  const queen = board.square('f3')!.querySelector<HTMLElement>('.draggablePiece')!;
  board.dropPiece(queen, board.square('f7')!);
  assert.equal(board.pieceAt('f7'), 'wq');
  assert.equal(board.pieceAt('f3'), null);
  assert.equal(board.square('f7')!.querySelectorAll('.draggablePiece').length, 1);
  assert.deepEqual(moves, [{ colour: 'w', piece: 'Q', to: 'f7' }]);
});

test('dropping a piece back on its own square is not a move', () => {
  const { board, moves } = setUp('6k1/5ppp/8/8/8/8/5PPP/R5K1');
  const rook = board.square('a1')!.querySelector<HTMLElement>('.draggablePiece')!;
  board.dropPiece(rook, board.square('a1')!);
  assert.deepEqual(moves, []);
});

test('remove takes the board off the page', () => {
  const { board, container } = setUp('8/8/8/8/8/8/8/8');
  board.remove();
  assert.equal(container.querySelector('#chessBoard'), null);
});
