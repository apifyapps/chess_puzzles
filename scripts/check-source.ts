// Checks whether the puzzle source still answers with puzzles.
//   npm run check-source                 # the APIfy API the app uses by default
//   npm run check-source -- <url>        # any other JSONP or JSON source
// Exits 0 when the source returns puzzles, 1 when it is down or broken.
import { DEFAULT_PUZZLES_URL, parsePuzzles } from '../src/puzzles.ts';

const url = process.argv[2] ?? process.env.PUZZLES_URL ?? DEFAULT_PUZZLES_URL;
const requestUrl = `${url}${url.includes('?') ? '&' : '?'}callback=check`;

try {
  const response = await fetch(requestUrl, { signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error(`HTTP ${response.status} ${response.statusText}`);
  const body = (await response.text()).trim();
  // Unwrap "check(...)" or "check(...);" when the source speaks JSONP.
  const jsonp = /^check\(([\s\S]*)\);?$/.exec(body);
  // APIfy sends the list as a JSON-encoded string; other sources may send the list itself.
  const data: unknown = JSON.parse(jsonp ? jsonp[1]! : body);
  const puzzles: unknown = typeof data === 'string' ? parsePuzzles(data) : data;
  if (!Array.isArray(puzzles) || puzzles.length === 0) throw new Error('no puzzles in the response');
  console.log(`OK: ${url} returned ${puzzles.length} puzzles`);
} catch (error) {
  const reason = error instanceof Error ? (error.cause instanceof Error ? `${error.message}: ${error.cause.message}` : error.message) : String(error);
  console.error(`BROKEN: ${url} (${reason})`);
  console.error('Run the app with PUZZLES_URL=/mock/chess_puzzles_one.json to use the mock puzzles.');
  process.exitCode = 1;
}
