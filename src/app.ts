import { Board } from './board.ts';
import {
  DEFAULT_PUZZLES_URL,
  isSolution,
  jsonpUrl,
  nextPuzzleNumber,
  parsePuzzles,
  previousPuzzleNumber,
  randomPuzzleNumber,
  type Puzzle,
} from './puzzles.ts';

const puzzlesUrl = document.body.dataset.puzzlesUrl || DEFAULT_PUZZLES_URL;

let puzzles: Puzzle[] = [];
let puzzleNum = 1;
let score = 0;
let board: Board | null = null;

function displayPuzzle(): void {
  const puzzle = puzzles[puzzleNum - 1];
  if (!puzzle) return;

  $('.puzzlenum').text(String(puzzleNum));
  $('.result').removeClass('won lost').text('');
  $('.instructions').text(puzzle.instructions);

  board?.remove();
  board = new Board(document.getElementById('board')!, puzzle.fen, {
    onMove: (move) => (isSolution(move, puzzle.solution) ? won() : lost()),
  });
}

function won(): void {
  score += 100;
  $('.points').text(String(score));
  $('.result').removeClass('lost').addClass('won').text('You won!!!');
}

function lost(): void {
  $('.result')
    .removeClass('won')
    .addClass('lost')
    .html('Try again! <a href="#" class="reset">Reset</a>');
}

function showLoadError(): void {
  $('.instructions').text(`Couldn't load the puzzles from ${puzzlesUrl}.`);
}

$(() => {
  // jQuery 4 no longer turns a JSON request with "callback=?" into JSONP,
  // so JSONP is asked for explicitly.
  $.ajax({ url: jsonpUrl(puzzlesUrl), dataType: 'jsonp', timeout: 10000 })
    .done((payload: unknown) => {
      try {
        puzzles = parsePuzzles(payload);
      } catch {
        showLoadError();
        return;
      }
      if (puzzles.length === 0) {
        showLoadError();
        return;
      }
      displayPuzzle();
    })
    .fail(showLoadError);

  $('#prev').on('click', () => {
    const previous = previousPuzzleNumber(puzzleNum);
    if (previous !== null) {
      puzzleNum = previous;
      displayPuzzle();
    }
  });

  $('#next').on('click', () => {
    const next = nextPuzzleNumber(puzzleNum, puzzles.length);
    if (next !== null) {
      puzzleNum = next;
      displayPuzzle();
    }
  });

  $('#random').on('click', () => {
    if (puzzles.length === 0) return;
    puzzleNum = randomPuzzleNumber(puzzles.length);
    displayPuzzle();
  });

  // The Reset link is added after a wrong move, so the click is delegated.
  $(document).on('click', '.reset', (event) => {
    event.preventDefault();
    displayPuzzle();
  });
});
