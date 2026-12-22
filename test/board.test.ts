import assert from 'node:assert/strict';
import { test } from 'node:test';
import { JSDOM } from 'jsdom';
import { Board, fenToPosition, moveName } from '../src/board.ts';

function setUp(fen: string) {
  const dom = new JSDOM('<!doctype html><body></body>');
  const doc = dom.window.document as unknown as Document;
  const moves: string[] = [];
  const board = new Board(doc, fen, { callback: (move) => moves.push(move) });
  const pieceIn = (file: number, rank: number) => board.square(file, rank)!.querySelector<HTMLElement>('.draggablePiece');
  return { board, doc, moves, pieceIn };
}

test('fenToPosition reads ranks 8 to 1 and files a to h, 0 for empty squares', () => {
  const position = fenToPosition('6k1/5ppp/8/8/8/8/5PPP/R5K1');
  assert.deepEqual(position[0], [0, 0, 0, 0, 0, 0, 'bk', 0]);
  assert.deepEqual(position[7], ['wr', 0, 0, 0, 0, 0, 'wk', 0]);
  assert.deepEqual(position[3], Array(8).fill(0));
});

test('moveName reads the piece from the class, uppercase for white', () => {
  assert.equal(moveName('draggablePiece wq piece', 6, 7), 'Qf7');
  assert.equal(moveName('draggablePiece bq piece', 8, 4), 'qh4');
  assert.equal(moveName('draggablePiece wp piece', 7, 7), 'Pg7');
});

test('Board adds 64 squares with the pieces of the FEN to the end of the body', () => {
  const { board, doc } = setUp('6k1/5ppp/8/8/8/8/5PPP/R5K1');
  assert.equal(doc.body.lastElementChild, board.element);
  assert.equal(doc.querySelectorAll('#chessBoard .square').length, 64);
  assert.equal(doc.querySelectorAll('.draggablePiece').length, 9);
  assert.ok(board.square(1, 1)!.querySelector('.wr'));
  assert.ok(board.square(7, 8)!.querySelector('.bk'));
  assert.equal(board.square(1, 1)!.style.top, '315px');
  assert.equal(board.square(8, 8)!.style.left, '315px');
  assert.equal(board.square(1, 1)!.querySelector('.squareNotation')!.textContent, 'a1');
});

test('dropping a piece on an empty square moves it and reports the move', () => {
  const { board, moves, pieceIn } = setUp('6k1/5ppp/8/8/8/8/5PPP/R5K1');
  board.dropPiece(pieceIn(1, 1)!, board.square(1, 8)!);
  assert.ok(board.square(1, 8)!.querySelector('.wr'));
  assert.equal(pieceIn(1, 1), null);
  assert.deepEqual(moves, ['Ra8']);
});

test('known limitation kept as before: a capture reports the hidden captured piece', () => {
  // Suggested fix in the PR description; behaviour is unchanged here.
  const { board, moves, pieceIn } = setUp('r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR');
  board.dropPiece(pieceIn(6, 3)!, board.square(6, 7)!);
  const pieces = [...board.square(6, 7)!.querySelectorAll<HTMLElement>('.draggablePiece')];
  assert.equal(pieces.length, 2);
  assert.equal(pieces[0]!.style.display, 'none');
  assert.deepEqual(moves, ['pf7']);
});

test('remove takes the board off the page', () => {
  const { board, doc } = setUp('8/8/8/8/8/8/8/8');
  board.remove();
  assert.equal(doc.querySelector('#chessBoard'), null);
});
