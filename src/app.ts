// Ported from public/javascripts/app.js with the same behaviour.
import { Board } from './board.ts';
import { DEFAULT_PUZZLES_URL, getRandomNumber, isSolution, jsonpUrl, parsePuzzles, type Puzzle } from './puzzles.ts';

// PUZZLES_URL (set on the server) can point the page at another source, such
// as the mock puzzles; without it the page uses the APIfy API as before.
const puzzlesUrl = jsonpUrl(document.body.dataset.puzzlesUrl || DEFAULT_PUZZLES_URL);
let puzzleNum = 1;
let maxPuzzleNum = 0;
let score = 0;
let puzzles: Puzzle[] = [];

$(() => {
  // jQuery 4 no longer turns a JSON request with "callback=?" into JSONP,
  // so JSONP is asked for explicitly.
  $.ajax({ url: puzzlesUrl, dataType: 'jsonp' }).done((data: string) => {
    puzzles = parsePuzzles(data);
    maxPuzzleNum = puzzles.length;
    displayPuzzle();
  });

  function displayPuzzle(): void {
    $('.puzzlenum').html(String(puzzleNum));
    $('.result').html('');
    const puzzle = puzzles[puzzleNum - 1]!;
    $('#chessBoard').remove();
    new Board(document, puzzle.fen, {
      callback: (move) => {
        if (isSolution(move, puzzle.solution)) {
          won();
        } else {
          lost();
        }
      },
    });
    $('.instructions').html(puzzle.instructions);
  }

  function won(): void {
    displayScore((score += 100));
    $('.result').removeClass('won').removeClass('lost').addClass('won');
    $('.result').html('You won!!!');
  }

  function lost(): void {
    $('.result').removeClass('won').removeClass('lost').addClass('lost');
    $('.result').html('Try again! <a href="#" class="reset">Reset</a>');
  }

  function displayScore(_score: number): void {
    $('.points').html(String(score));
  }

  $('#prev').on('click', () => {
    if (puzzleNum > 1) {
      puzzleNum -= 1;
      displayPuzzle();
    }
  });

  $('#next').on('click', () => {
    if (puzzleNum < maxPuzzleNum) {
      puzzleNum += 1;
      displayPuzzle();
    }
  });

  $('#random').on('click', () => {
    puzzleNum = getRandomNumber(maxPuzzleNum);
    displayPuzzle();
  });

  // .live() was removed from jQuery; a delegated .on() does the same.
  $(document).on('click', '.reset', () => {
    displayPuzzle();
  });

  $('#reset').on('click', () => {
    $('.result').html('');
  });
});
