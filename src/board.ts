// The chess board: draws a FEN position and lets the player drag a piece to
// another square. A TypeScript port of the jQuery Chess plugin the app used
// (github.com/serbanghita/jQuery-Chess), with jQuery UI draggable/droppable
// and jQuery UI Touch Punch replaced by Pointer Events, which work for mouse,
// pen and touch.
import type { BoardMove, Colour, PieceLetter } from './puzzles.ts';

/** A piece's CSS class: colour then piece, e.g. "wq" or "bp". */
export type PieceCode = `${Colour}${Lowercase<PieceLetter>}`;

/** Rows of the board from rank 8 down to rank 1, each from file a to h. */
export type Position = Array<Array<PieceCode | null>>;

export const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] as const;

const PIECE_CODE = /^[wb][kqrbnp]$/;

/** Turns the piece placement part of a FEN into rows of piece codes. */
export function fenToPosition(fen: string): Position {
  const placement = fen.trim().split(/\s+/)[0] ?? '';
  const rows = placement.split('/');
  if (rows.length !== 8) {
    throw new RangeError(`A FEN position has 8 ranks, got ${rows.length}: "${fen}"`);
  }
  return rows.map((row) => {
    const squares: Array<PieceCode | null> = [];
    for (const cell of row) {
      if (/[1-8]/.test(cell)) {
        for (let i = 0; i < Number(cell); i += 1) squares.push(null);
      } else if (/[kqrbnp]/i.test(cell)) {
        const colour: Colour = cell === cell.toUpperCase() ? 'w' : 'b';
        squares.push(`${colour}${cell.toLowerCase()}` as PieceCode);
      } else {
        throw new RangeError(`Unexpected "${cell}" in FEN "${fen}"`);
      }
    }
    if (squares.length !== 8) {
      throw new RangeError(`A FEN rank has 8 squares, got ${squares.length}: "${row}"`);
    }
    return squares;
  });
}

/** Square name for 1-based file and rank, e.g. (6, 7) is "f7". */
export function squareName(file: number, rank: number): string {
  return `${FILES[file - 1]}${rank}`;
}

/** The move made by putting a piece of this code on this square. */
export function moveFor(code: PieceCode, square: string): BoardMove {
  return {
    colour: code[0] as Colour,
    piece: code[1]!.toUpperCase() as PieceLetter,
    to: square,
  };
}

export interface BoardOptions {
  squareSize?: number;
  /** Image drawn under each piece's CSS background. */
  pieceImage?: string;
  /** Called after the player drops a piece on another square. */
  onMove?: (move: BoardMove) => void;
}

export class Board {
  readonly element: HTMLElement;
  private readonly inner: HTMLElement;
  private readonly squareSize: number;
  private readonly pieceImage: string;
  private readonly onMove: (move: BoardMove) => void;

  constructor(container: HTMLElement, fen: string, options: BoardOptions = {}) {
    const doc = container.ownerDocument;
    this.squareSize = options.squareSize ?? 45;
    this.pieceImage = options.pieceImage ?? '/img/1x1.png';
    this.onMove = options.onMove ?? (() => {});

    this.element = doc.createElement('div');
    this.element.id = 'chessBoard';
    this.element.className = 'chessBoard';
    Object.assign(this.element.style, {
      position: 'relative',
      width: `${this.squareSize * 8}px`,
      height: `${this.squareSize * 8}px`,
    });

    this.inner = doc.createElement('div');
    this.inner.id = 'chessBoardInner';
    this.inner.className = 'chessBoardInner';

    this.buildSquares();
    this.placePieces(fenToPosition(fen));

    this.element.append(this.inner);
    container.append(this.element);
  }

  /** The square element for a name like "e4". */
  square(name: string): HTMLElement | null {
    return this.inner.querySelector<HTMLElement>(`.square[data-square="${name}"]`);
  }

  /** The piece code on a square, or null when it is empty. */
  pieceAt(name: string): PieceCode | null {
    const piece = this.square(name)?.querySelector<HTMLElement>('.draggablePiece');
    return (piece?.dataset.piece as PieceCode | undefined) ?? null;
  }

  /**
   * Puts a piece on a square, capturing whatever stood there, and reports the
   * move. Dragging ends here; tests call it directly.
   */
  dropPiece(piece: HTMLElement, square: HTMLElement): void {
    const from = piece.closest<HTMLElement>('.square');
    resetDrag(piece);
    if (from === square) return;

    for (const captured of square.querySelectorAll('.draggablePiece')) captured.remove();
    square.append(piece);
    this.onMove(moveFor(piece.dataset.piece as PieceCode, square.dataset.square!));
  }

  remove(): void {
    this.element.remove();
  }

  private buildSquares(): void {
    const doc = this.inner.ownerDocument;
    for (let file = 1; file <= 8; file += 1) {
      for (let rank = 1; rank <= 8; rank += 1) {
        const name = squareName(file, rank);
        const square = doc.createElement('div');
        // Same ids and classes as the jQuery plugin, which styles.scss uses.
        square.id = `pos${file}${rank}`;
        square.dataset.square = name;
        square.className = `square ${(file - 1) % 2 ? 'evenX' : 'oddX'} ${(rank - 1) % 2 ? 'evenY' : 'oddY'}`;
        Object.assign(square.style, {
          position: 'absolute',
          left: `${(file - 1) * this.squareSize}px`,
          top: `${(8 - rank) * this.squareSize}px`,
          width: `${this.squareSize}px`,
          height: `${this.squareSize}px`,
        });

        const notation = doc.createElement('div');
        notation.className = 'squareNotation';
        Object.assign(notation.style, { position: 'absolute', bottom: '0', left: '0', fontSize: '56%' });
        notation.textContent = name;

        square.append(notation);
        this.inner.append(square);
      }
    }
  }

  private placePieces(position: Position): void {
    position.forEach((row, rowIndex) => {
      const rank = 8 - rowIndex;
      row.forEach((code, fileIndex) => {
        if (code && PIECE_CODE.test(code)) {
          this.square(squareName(fileIndex + 1, rank))!.append(this.createPiece(code));
        }
      });
    });
  }

  private createPiece(code: PieceCode): HTMLImageElement {
    const piece = this.inner.ownerDocument.createElement('img');
    piece.src = this.pieceImage;
    piece.width = this.squareSize;
    piece.height = this.squareSize;
    piece.alt = code;
    piece.draggable = false;
    piece.dataset.piece = code;
    piece.className = `draggablePiece ${code}`;
    piece.addEventListener('pointerdown', (event) => this.startDrag(piece, event));
    return piece;
  }

  private startDrag(piece: HTMLElement, down: PointerEvent): void {
    if (down.button !== 0) return;
    down.preventDefault();
    piece.setPointerCapture(down.pointerId);
    piece.classList.add('dragging');

    const move = (event: PointerEvent): void => {
      piece.style.transform = `translate(${event.clientX - down.clientX}px, ${event.clientY - down.clientY}px)`;
    };
    const end = (event: PointerEvent): void => {
      piece.removeEventListener('pointermove', move);
      piece.removeEventListener('pointerup', end);
      piece.removeEventListener('pointercancel', end);
      const target = event.type === 'pointerup' ? this.squareAt(event.clientX, event.clientY, piece) : null;
      if (target) {
        this.dropPiece(piece, target);
      } else {
        resetDrag(piece); // dropped off the board: the piece goes back
      }
    };

    piece.addEventListener('pointermove', move);
    piece.addEventListener('pointerup', end);
    piece.addEventListener('pointercancel', end);
  }

  /** The square under a point, looking past the piece being dragged. */
  private squareAt(x: number, y: number, dragged: HTMLElement): HTMLElement | null {
    const hits = this.inner.ownerDocument.elementsFromPoint(x, y);
    for (const hit of hits) {
      if (hit === dragged) continue;
      const square = hit.closest<HTMLElement>('.square');
      if (square && this.inner.contains(square)) return square;
    }
    return null;
  }
}

function resetDrag(piece: HTMLElement): void {
  piece.classList.remove('dragging');
  piece.style.transform = '';
}
