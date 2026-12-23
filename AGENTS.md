# chess_puzzles

Chess Mate In One: chess puzzles where you checkmate in one move by dragging a
piece; a right answer scores 100 points. Puzzles load in the browser as JSONP
from an APIfy API (`chess_puzzles_one`). Sinatra on Ruby 4.0 with TypeScript in
the browser. One of the APIfy apps (github.com/apifyapps). The APIfy API
(apify.heroku.com) is offline, so use the mock puzzles when running or testing.

## Commands

```sh
bundle install && npm install
npm run build                                              # src/*.ts -> public/javascripts, jQuery and Bootstrap -> public/vendor
PUZZLES_URL=/mock/chess_puzzles_one.json bundle exec rackup   # http://localhost:9292 on mock puzzles
bundle exec rake test        # routes, markup, SCSS, mock API
npm test                     # puzzle and board logic, mock puzzles are real mates in one
npm run typecheck
npm run check-source         # does the APIfy source still answer?
```

## Layout

- `app.rb`, `config.rb`, `helper.rb`, `config.ru`: the Sinatra app
- `src/puzzles.ts`: puzzle data and answer checking; `src/board.ts`: board drawing and dragging; `src/app.ts`: page wiring
- `mock/chess_puzzles_one.json`: mock puzzles in the APIfy format (a JSON-encoded string of `{fen, instructions, solution}`)
- `views/`: Haml templates; `public/stylesheets/sass/`: SCSS compiled on request; `public/img/`: board and pieces
- `scripts/`: `copy-vendor.ts` and `check-source.ts`
- `pgn_parser.rb`: one-off script that turned a PGN file into puzzle rows

## Conventions

- `public/javascripts/` and `public/vendor/` are build output; never commit them.
- Keep mock puzzles in the APIfy format so the app works against either.

<!-- agentic-engineering:skills:start (managed by apify-commons/agentic-engineering-setup.sh) -->
## Agent skills

Skills live in `.agents/skills`, and `.claude/skills` is a symlink to it.
`.agents/skills.yaml` lists them: the pstack skills (start with `poteto-mode`,
which picks the right workflow for a task), the `pdlc-*` product development
skills, and `ponytail-review` for reviewing a change before a PR.

The skills come from git repos pinned as submodules in `.agents/skills-repos`,
which `git clone --recurse-submodules` leaves out. After cloning, and after editing `.agents/skills.yaml`, run
`.agents/install-skills.sh`. Don't edit files under `.agents/skills-repos`:
change a source's `ref` in `.agents/skills.yaml` instead. A skill made for this
repo alone goes in `.agents/skills/<name>/SKILL.md` as a normal folder.
Skills that need per-repo settings (the `pdlc-*` skills) keep them under
`config:` in `.agents/skills.yaml`, which is committed.
<!-- agentic-engineering:skills:end -->
