require 'sinatra/base'

class Chess < Sinatra::Base
  configure do
    enable :sessions
  end

  set :root, File.dirname(__FILE__)
  set :stylesheets, File.join(root, 'public', 'stylesheets', 'sass')

  # Where the browser loads the puzzles from. The default is the APIfy
  # "Chess puzzles: mate in one" API, which went offline with Heroku's free
  # dynos. Set PUZZLES_URL to another JSONP source, or to /mock/chess_puzzles_one.json
  # to play with the bundled mock puzzles.
  set :puzzles_url, ENV.fetch('PUZZLES_URL', 'https://apify.heroku.com/api/chess_puzzles_one.json')
  set :mock_puzzles, File.join(root, 'mock', 'chess_puzzles_one.json')
end
