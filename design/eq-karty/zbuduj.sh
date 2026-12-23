#!/bin/sh
# Składa artefakt: kopia gry + prototyp kart (proto.js, proto.css) + strona z przełącznikami (strona.html).
# Użycie: sh design/eq-karty/zbuduj.sh /tmp/eq-art
set -e
R=$(cd "$(dirname "$0")/../.." && pwd); O=${1:-/tmp/eq-art}
rm -rf "$O"; mkdir -p "$O/proto"
cp -r "$R/assets" "$O/"
cp "$R/design/eq-karty/proto.js" "$R/design/eq-karty/proto.css" "$O/proto/"
cp "$R/design/eq-karty/strona.html" "$O/index.html"
sed 's#</body>#<link rel="stylesheet" href="proto/proto.css"><script defer src="proto/proto.js"></script></body>#' "$R/game.html" > "$O/game.html"
grep -q proto/proto.js "$O/game.html" || { echo "brak </body> w game.html"; exit 1; }
echo "gotowe: $O"
