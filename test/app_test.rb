ENV['APP_ENV'] = 'test'

require 'minitest/autorun'
require 'rack/test'
require 'json'
require_relative '../app'

class ChessTest < Minitest::Test
  include Rack::Test::Methods

  def app
    Chess
  end

  def test_home_page_renders_the_puzzle_page
    get '/'

    assert last_response.ok?
    body = last_response.body
    assert_includes body, '<title>Chess Puzzles</title>'
    assert_includes body, 'id="board"'
    assert_includes body, 'id="prev"'
    assert_includes body, 'id="random"'
    assert_includes body, 'id="next"'
    assert_includes body, 'class="puzzlenum"'
    assert_includes body, 'src="/javascripts/app.js"'
    assert_includes body, 'href="/vendor/bootstrap/bootstrap.min.css"'
  end

  def test_home_page_uses_the_default_source_unless_puzzles_url_is_set
    get '/'
    refute_includes last_response.body, 'data-puzzles-url'

    Chess.set :puzzles_url, '/mock/chess_puzzles_one.json'
    get '/'
    assert_includes last_response.body, 'data-puzzles-url="/mock/chess_puzzles_one.json"'
  ensure
    Chess.set :puzzles_url, nil
  end

  def test_styles_are_compiled_from_scss
    get '/stylesheets/styles.css'

    assert last_response.ok?
    assert_match %r{text/css}, last_response.content_type
    assert_match(/\.won\s*\{\s*color:\s*#339966;?\s*\}/, last_response.body)
    assert_includes last_response.body, 'touch-action: none'
  end

  def test_unknown_stylesheet_is_not_found
    get '/stylesheets/missing.css'

    assert_equal 404, last_response.status
  end

  def test_mock_source_answers_jsonp_like_apify
    get '/mock/chess_puzzles_one.json', callback: 'jQuery123_456'

    assert last_response.ok?
    assert_match %r{javascript}, last_response.content_type
    match = last_response.body.match(/\AjQuery123_456\((.*)\);\z/m)
    refute_nil match
    # APIfy sent the list as a JSON-encoded string inside the callback.
    puzzles = JSON.parse(JSON.parse(match[1]))
    assert_operator puzzles.size, :>=, 10
    assert puzzles.all? { |puzzle| puzzle.key?('fen') && puzzle.key?('instructions') && puzzle.key?('solution') }
  end

  def test_mock_source_without_callback_is_plain_json
    get '/mock/chess_puzzles_one.json'

    assert last_response.ok?
    assert_match %r{application/json}, last_response.content_type
    assert_kind_of Array, JSON.parse(JSON.parse(last_response.body))
  end

  def test_mock_source_rejects_unsafe_callbacks
    get '/mock/chess_puzzles_one.json', callback: 'alert(1)//'

    assert_equal 400, last_response.status
  end
end
