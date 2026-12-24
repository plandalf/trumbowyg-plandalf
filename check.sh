#!/bin/bash
set -eu
cd "$(dirname "$0")"
mkdir -p .sandbox dist
export npm_config_cache="$PWD/.sandbox/cache" npm_config_audit=false npm_config_fund=false npm_config_fetch_retries=1
(cd .sandbox && test -f package.json || echo '{"private":true,"type":"module"}' >package.json)
(cd .sandbox && npm install esbuild jshint)
.sandbox/node_modules/.bin/esbuild browser.js --bundle --format=iife --outfile=trumbowyg.plandalf.js
.sandbox/node_modules/.bin/jshint --config .jshintrc trumbowyg.plandalf.js
npm pack --pack-destination dist --silent
tar tzf dist/*.tgz
if tar xOzf dist/*.tgz | LC_ALL=C grep -aEq '/Users/|/private/tmp/|\.sandbox/'; then exit 1; fi
cp *.mjs .sandbox/
cd .sandbox
test -f package.json || echo '{"private":true,"type":"module"}' >package.json
npm uninstall trumbowyg-plandalf
npm install jsdom@24 eslint@9 esbuild prettier trumbowyg@2.31.0 jquery@3 ../dist/*.tgz
(cd .. && .sandbox/node_modules/.bin/eslint .)
trap '../sandbox.sh stop' EXIT
for phase in install reinstall remove restore; do
 case $phase in
 reinstall|restore) npm install --force ../dist/*.tgz;;
 remove) npm uninstall trumbowyg-plandalf;;
 esac
 ../sandbox.sh start
 node http.mjs "$phase"
 if test "$phase" = restore; then
   node test.mjs
   for runtime in "$HOME"/Library/Application\ Support/Herd/config/nvm/versions/node/*/bin/node; do
     if test -x "$runtime" && test "$("$runtime" -v)" != "$(node -v)"; then "$runtime" test.mjs; fi
   done
 fi
 ../sandbox.sh stop
done
