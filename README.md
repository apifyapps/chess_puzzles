# Chess Mate In One

Chess Mate in One is a collection of chess puzzles where the objective is to
checkmate your opponent in one move. Drag a piece to make your move; a right
answer scores 100 points.

The puzzles are loaded in the browser from the APIfy "Chess puzzles: mate in
one" API (`https://apify.heroku.com/api/chess_puzzles_one.json`). That API ran
on Heroku's free plan, which ended in November 2022, so it is offline. Until it
has a new home, use the bundled mock puzzles (see below).

## Requirements

- Ruby 4.0 (see `.ruby-version`) and Bundler
- Node.js 22.18 or later (runs the TypeScript build and test scripts without a compile step)

## Run it

```sh
bundle install
npm install
npm run build        # compiles src/*.ts to public/javascripts and copies jQuery and Bootstrap to public/vendor
bundle exec rackup   # serves the app on http://localhost:9292
```

`public/javascripts/` and `public/vendor/` are build output and are not committed,
so run `npm run build` before starting the app and after changing anything in `src/`.

### Puzzle source and mock data

The page loads puzzles from the URL in the `PUZZLES_URL` environment variable,
or from the APIfy API when it isn't set. The source must answer JSONP (or be on
the same site) with a list of `{"fen", "instructions", "solution"}` objects,
either as a list or, like APIfy, as a JSON-encoded string of one.

To play with the mock puzzles in `mock/chess_puzzles_one.json`, which the app
serves in the same format as APIfy:

```sh
PUZZLES_URL=/mock/chess_puzzles_one.json bundle exec rackup
```

To check whether a source is up and returning puzzles:

```sh
npm run check-source                 # the APIfy API
npm run check-source -- <url>        # any other source
```

## Tests

```sh
bundle exec rake test   # Sinatra routes, page markup, the SCSS stylesheet and the mock API
npm test                # puzzle and board logic, and that each mock puzzle is a real mate in one
npm run typecheck       # strict type check of the app, tests and scripts
```

## Layout

- `app.rb`, `config.rb`, `helper.rb`, `config.ru`: the Sinatra app
- `views/`: Haml templates
- `public/stylesheets/sass/`: SCSS, compiled on request with Dart Sass (`sass-embedded`)
- `public/img/`: board and piece images
- `src/`: TypeScript for the page (`puzzles.ts` holds the puzzle data and answer checking,
  `board.ts` draws the board and handles dragging, `app.ts` wires them to the page)
- `mock/chess_puzzles_one.json`: mock puzzles in the APIfy format
- `scripts/`: build helper (`copy-vendor.ts`) and source check (`check-source.ts`)
- `pgn_parser.rb`: the one-off script that turned a PGN file of puzzles into table rows
