require 'sinatra/base'

class Chess < Sinatra::Base
  configure do
    enable :sessions
  end

  set :root, File.dirname(__FILE__)
  set :stylesheets, File.join(root, 'public', 'stylesheets', 'sass')

  # Where the browser loads the puzzles from. Unset, the page uses the APIfy
  # "Chess puzzles: mate in one" API as before, which went offline with
  # Heroku's free dynos. Set PUZZLES_URL=/mock/chess_puzzles_one.json to play
  # with the bundled mock puzzles.
  set :puzzles_url, ENV.fetch('PUZZLES_URL', nil)
  set :mock_puzzles, File.join(root, 'mock', 'chess_puzzles_one.json')
end
