#!/bin/bash
# Lancé par le Mac (launchd) : « video » chaque soir, « analyse » le dimanche.
cd "$(dirname "$0")/.." || exit 1
mkdir -p logs
journal="logs/$(date +%Y-%m-%d)-$1.log"
# Après une mise à jour du projet, installe les nouvelles bibliothèques.
if [ package.json -nt node_modules/.package-lock.json ] || [ ! -d node_modules ]; then npm install --no-fund --no-audit >>"$journal" 2>&1; fi
case "$1" in
  video)   node pipeline/fabriquer.mjs >>"$journal" 2>&1 ;;
  analyse) node pipeline/analyser.mjs >>"$journal" 2>&1 ;;
  *) echo "usage : lancer.sh video|analyse"; exit 1 ;;
esac
code=$?
if [ $code -eq 0 ]; then msg="Vidéo du soir prête"; [ "$1" = analyse ] && msg="Bilan de la semaine prêt"
else msg="Problème : voir $journal"; fi
osascript -e "display notification \"$msg\" with title \"Mental d'Empire\"" 2>/dev/null
exit $code
