require 'bundler/setup'
require 'json'
require 'sinatra/base'
require 'haml'
require 'sass-embedded'
require './config'
require './helper'

class Chess < Sinatra::Base
  # JSONP callback names are written into the response as script, so only
  # plain identifiers (what jQuery generates) are accepted.
  JSONP_CALLBACK = /\A[A-Za-z_$][\w$.]*\z/

  get '/' do
    haml :index
  end

  # Replaces Sass::Plugin::Rack from the old Ruby Sass gem, which no longer
  # works. The SCSS is compiled with Dart Sass (sass-embedded) on request and
  # cached by Sinatra outside development.
  get '/stylesheets/:name.css' do
    template = params[:name]
    pass unless File.exist?(File.join(settings.stylesheets, "#{template}.scss"))

    content_type :css
    scss template.to_sym, views: settings.stylesheets
  end

  # Mock of the APIfy endpoint, so the app can be played and tested while the
  # real source is offline. Like APIfy, the JSON payload is a JSON-encoded
  # string, wrapped in the JSONP callback when one is given.
  get '/mock/chess_puzzles_one.json' do
    payload = JSON.generate(File.read(settings.mock_puzzles))
    callback = params[:callback]

    if callback.nil? || callback.empty?
      content_type :json
      payload
    else
      halt 400, 'Invalid callback' unless callback.match?(JSONP_CALLBACK)
      content_type :js
      "#{callback}(#{payload});"
    end
  end
end
