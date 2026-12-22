// The chess board: a TypeScript port of the jQuery Chess plugin the app used
// (public/javascripts/jquery.chess.js, from github.com/serbanghita/jQuery-Chess),
// with the same behaviour. jQuery UI draggable/droppable and jQuery UI Touch
// Punch are replaced by Pointer Events, which work for mouse, pen and touch.

export type PieceCode =
  | 'wp' | 'wr' | 'wn' | 'wb' | 'wk' | 'wq'
  | 'bp' | 'br' | 'bn' | 'bb' | 'bk' | 'bq';

/** Rows of the board from rank 8 down to rank 1; 0 is an empty square. */
export type Position = Array<Array<string | 0>>;

const PIECE_CODES: readonly string[] = ['wp', 'wr', 'wn', 'wb', 'wk', 'wq', 'bp', 'br', 'bn', 'bb', 'bk', 'bq'];
const X_LITERAL = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

/** Turns the piece placement part of a FEN into rows, as _fenToPosition did. */
export function fenToPosition(fen: string): Position {
  const position: Position = [];
  for (const row of fen.split('/')) {
    const positionRow: Array<string | 0> = [];
    for (const cell of row.split('')) {
      if (Number(cell)) {
        for (let k = 0; k < Number(cell); k += 1) positionRow.push(0);
      } else if (cell === cell.toUpperCase()) {
        positionRow.push(`w${cell.toLowerCase()}`);
      } else if (cell === cell.toLowerCase()) {
        positionRow.push(`b${cell.toLowerCase()}`);
      }
    }
    position.push(positionRow);
  }
  return position;
}

/**
 * The move reported when a piece is dropped on a square, as _findMove did:
 * the piece letter (uppercase for white) and the square, e.g. "Qf7", "qh4" or
 * "Pg7". The piece is read from the first piece in the square.
 */
export function moveName(pieceClass: string, file: number, rank: number): string {
  const moved = /\s(w|b)(.)\s/.exec(pieceClass);
  if (!moved) throw new Error(`No piece in class "${pieceClass}"`);
  const [, colour, letter] = moved;
  const piece = colour === 'w' ? letter!.toUpperCase() : letter!;
  return `${piece}${X_LITERAL[file - 1]}${rank}`;
}

export interface BoardOptions {
  squareSize?: number;
  /** Where the board is added; the plugin added it to the end of <body>. */
  appendTo?: HTMLElement;
  /** Called with the move after a piece is dropped on a square. */
  callback?: (move: string) => void;
}

export class Board {
  readonly element: HTMLElement;
  private readonly inner: HTMLElement;
  private readonly squareSize: number;
  private readonly callback: (move: string) => void;

  constructor(doc: Document, fen: string, options: BoardOptions = {}) {
    this.squareSize = options.squareSize ?? 45;
    this.callback = options.callback ?? ((move) => console.log(move));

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

    this.buildBoard();
    this.arrangePosition(fenToPosition(fen));

    this.element.append(this.inner);
    (options.appendTo ?? doc.body).append(this.element);
  }

  /** The square element for 1-based file and rank (id "pos<file><rank>"). */
  square(file: number, rank: number): HTMLElement | null {
    return this.inner.querySelector<HTMLElement>(`#pos${file}${rank}`);
  }

  /**
   * Puts a piece on a square and reports the move, as the plugin's droppable
   * "drop" handler did: pieces already in the square are hidden, the piece is
   * added after them, and the move is read from the first piece there.
   * Dragging ends here; tests call it directly.
   */
  dropPiece(piece: HTMLElement, square: HTMLElement): void {
    endDrag(piece);
    for (const existing of square.querySelectorAll<HTMLElement>('.draggablePiece')) {
      existing.style.display = 'none';
    }
    square.append(piece);

    const location = square.id.replace('pos', '');
    const first = square.querySelector('img')!;
    this.callback(moveName(first.getAttribute('class') ?? '', Number(location[0]), Number(location[1])));
  }

  remove(): void {
    this.element.remove();
  }

  private buildBoard(): void {
    const doc = this.inner.ownerDocument;
    for (let x = 0; x < 8; x += 1) {
      for (let y = 0; y < 8; y += 1) {
        const file = x + 1;
        const rank = y + 1;
        const square = doc.createElement('div');
        square.id = `pos${file}${rank}`;
        square.className = `square ${x % 2 ? 'evenX' : 'oddX'} ${y % 2 ? 'evenY' : 'oddY'}`;
        Object.assign(square.style, {
          left: `${(file - 1) * this.squareSize}px`,
          top: `${(8 - rank) * this.squareSize}px`,
          position: 'absolute',
          width: `${this.squareSize}px`,
          height: `${this.squareSize}px`,
        });

        const notation = doc.createElement('div');
        Object.assign(notation.style, { position: 'absolute', bottom: '0', left: '0', fontSize: '56%' });
        notation.className = 'squareNotation';
        notation.textContent = `${X_LITERAL[file - 1]}${rank}`;

        square.append(notation);
        this.inner.append(square);
      }
    }
  }

  private arrangePosition(position: Position): void {
    position.reverse();
    position.forEach((row, y) => {
      row.forEach((code, x) => {
        if (code === 0) return;
        if (!PIECE_CODES.includes(code)) {
          // The plugin failed here too: it had no piece for the code.
          throw new TypeError(`Unknown piece "${code}"`);
        }
        this.square(x + 1, y + 1)?.append(this.createPiece(code as PieceCode));
      });
    });
  }

  private createPiece(code: PieceCode): HTMLImageElement {
    const piece = this.inner.ownerDocument.createElement('img');
    piece.src = 'img/1x1.png';
    piece.width = this.squareSize;
    piece.height = this.squareSize;
    piece.draggable = false;
    // A class after the piece code keeps the class string in the shape
    // moveName reads ("draggablePiece wq ui-draggable" with jQuery UI).
    piece.className = `draggablePiece ${code} piece`;
    piece.addEventListener('pointerdown', (event) => this.startDrag(piece, event));
    return piece;
  }

  /** Marks the squares ahead of a white pawn, as the plugin's rules() did. */
  private rules(piece: HTMLElement): void {
    if (!piece.classList.contains('wp')) return;
    const currentPos = piece.closest('.square')!.id.split('pos')[1]!;
    const currentX = parseInt(currentPos.substring(0, 1), 10);
    const currentY = parseInt(currentPos.substring(1, 2), 10);
    for (let i = currentY; i <= currentY + 2; i += 1) {
      this.inner.ownerDocument.getElementById(`pos${currentX}${i}`)?.classList.add('highlight');
    }
  }

  private startDrag(piece: HTMLElement, down: PointerEvent): void {
    if (down.button !== 0) return;
    down.preventDefault();
    piece.setPointerCapture(down.pointerId);
    piece.classList.add('dragging');
    this.rules(piece);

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
        endDrag(piece); // dropped off the board: the piece goes back ("revert: 'invalid'")
      }
    };

    piece.addEventListener('pointermove', move);
    piece.addEventListener('pointerup', end);
    piece.addEventListener('pointercancel', end);
  }

  /** The square under a point, looking past the piece being dragged. */
  private squareAt(x: number, y: number, dragged: HTMLElement): HTMLElement | null {
    for (const hit of this.inner.ownerDocument.elementsFromPoint(x, y)) {
      if (hit === dragged) continue;
      const square = hit.closest<HTMLElement>('.square');
      if (square && this.inner.contains(square)) return square;
    }
    return null;
  }
}

function endDrag(piece: HTMLElement): void {
  piece.classList.remove('dragging');
  piece.style.transform = '';
}
