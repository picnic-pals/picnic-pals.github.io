#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")/.."
# Pick a free port so another checkout using 8056 does not interfere.
TEST_PORT=$(python3 -c 'import socket; s=socket.socket(); s.bind(("127.0.0.1",0)); print(s.getsockname()[1]); s.close()')
export TEST_URL=http://127.0.0.1:$TEST_PORT/
python3 -m http.server "$TEST_PORT" --bind 127.0.0.1 >/dev/null 2>&1 &
server=$!
trap 'kill "$server" 2>/dev/null || true' EXIT
for attempt in {1..50}; do
  kill -0 "$server"
  if curl -fs "$TEST_URL" >/dev/null; then break; fi
  sleep 0.1
done
kill -0 "$server"
curl -fsS "$TEST_URL" >/dev/null
node tests/mastery-integrity.cjs
node tests/foodfight-start.cjs
node tests/foodfight-2.cjs
node tests/hoops-2.cjs
node tests/fixit-2.cjs
node tests/learning.cjs
node tests/learning-scenarios.cjs
node tests/story-pace.cjs
node tests/domains.cjs
node tests/share-compare.cjs
node tests/transfer-audit.cjs
node tests/secret-round.cjs
node tests/secret-worlds.cjs
node tests/starlight.cjs
node tests/variety.cjs
node tests/teaching.cjs
node tests/continuity.cjs
node tests/clue-coach.cjs
node tests/spaced-practice.cjs
node tests/make-ten.cjs
node tests/slugger.cjs
node tests/slugger-2.cjs
node tests/munch-2.cjs
node tests/placement.cjs
node tests/new-player.cjs
node tests/natural-placement.cjs
node tests/phonics.cjs
node tests/spelling.cjs
node tests/spelling-levels.cjs
node tests/spelling-pairs.cjs
node tests/family.cjs
node tests/retention.cjs
node tests/story-review.cjs
node tests/third.cjs
node tests/meadow-coach.cjs
node tests/word-trails.cjs
node tests/boss-build.cjs
node tests/reason-coach.cjs
node tests/meadow.cjs
node tests/meadow-cinematic.cjs
node tests/world-faceoffs.cjs
node tests/starts.cjs
node tests/evidence.cjs
node tests/cross-game.cjs
node tests/comparison-bridges.cjs
node tests/arithmetic-bridges.cjs
node tests/football.cjs
node tests/connected-decks.cjs
node tests/bubble-pace.cjs
node tests/bubble-2.cjs
node tests/friend-storybook.cjs
node tests/navigation.cjs
node tests/story-welcome.cjs
node tests/games-refresh.cjs
node tests/games-refresh-2.cjs
node tests/football-emoji.cjs
node tests/friends-refresh.cjs
node tests/stand-2.cjs
node tests/character-polish.cjs
node tests/tablet-fit.cjs
node tests/games-refresh-3.cjs
node tests/fit-all-games.cjs
node tests/view-return.cjs
