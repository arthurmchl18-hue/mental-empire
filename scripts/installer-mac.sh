#!/bin/bash
# Installation sur le Mac d'Arthur. À lancer une fois, depuis le dossier du projet :
#   bash scripts/installer-mac.sh
# Option : HEURE=21 MINUTE=0 bash scripts/installer-mac.sh  (par défaut 20 h 30)
set -e
cd "$(dirname "$0")/.."
DOSSIER="$(pwd)"
HEURE="${HEURE:-20}"
MINUTE="${MINUTE:-30}"

echo "== 1. Vérifications"
command -v node >/dev/null || { echo "Node.js manque : installe-le depuis https://nodejs.org (version LTS), puis relance."; exit 1; }
command -v claude >/dev/null || { echo "Claude Code manque : lance « curl -fsSL https://claude.ai/install.sh | bash », ferme et rouvre le Terminal, lance « claude » une fois pour te connecter, puis relance."; exit 1; }
echo "Node $(node -v), Claude Code $(claude --version 2>/dev/null | head -1)"

echo "== 2. Bibliothèques du projet"
npm install --no-fund --no-audit

echo "== 3. Fichier de configuration .env"
if [ ! -f .env ]; then
  cp .env.example .env
  mkdir -p "$HOME/Desktop/Mental d'Empire"
  sed -i '' "s|^DOSSIER_LIVRAISON=.*|DOSSIER_LIVRAISON=$HOME/Desktop/Mental d'Empire|" .env
  echo "Créé. Ouvre-le (open -e .env) et colle ta clé ElevenLabs après ELEVENLABS_API_KEY="
else
  echo ".env existe déjà, je n'y touche pas."
fi

echo "== 4. Lancement automatique le soir"
chmod +x scripts/lancer.sh
CHEMIN="$(dirname "$(command -v node)"):$(dirname "$(command -v claude)"):$HOME/.local/bin:/usr/local/bin:/opt/homebrew/bin:/usr/bin:/bin:/usr/sbin:/sbin"
AGENTS="$HOME/Library/LaunchAgents"
mkdir -p "$AGENTS"

ecrire_plist() { # $1 = nom, $2 = action, $3 = bloc horaire
  cat >"$AGENTS/com.mentaldempire.$1.plist" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>Label</key><string>com.mentaldempire.$1</string>
  <key>ProgramArguments</key><array><string>/bin/bash</string><string>$DOSSIER/scripts/lancer.sh</string><string>$2</string></array>
  <key>EnvironmentVariables</key><dict><key>PATH</key><string>$CHEMIN</string><key>HOME</key><string>$HOME</string></dict>
  <key>StartCalendarInterval</key>$3
  <key>WorkingDirectory</key><string>$DOSSIER</string>
</dict></plist>
PLIST
  launchctl unload "$AGENTS/com.mentaldempire.$1.plist" 2>/dev/null || true
  launchctl load "$AGENTS/com.mentaldempire.$1.plist"
}
ecrire_plist video video "<dict><key>Hour</key><integer>$HEURE</integer><key>Minute</key><integer>$MINUTE</integer></dict>"
ecrire_plist analyse analyse "<dict><key>Weekday</key><integer>0</integer><key>Hour</key><integer>$((HEURE - 1))</integer><key>Minute</key><integer>$MINUTE</integer></dict>"

echo
echo "Terminé. Une vidéo sera fabriquée chaque soir à ${HEURE}h${MINUTE} (si le Mac est en veille à ce moment-là, dès son réveil)."
echo "Le bilan de la semaine : le dimanche à $((HEURE - 1))h${MINUTE}."
echo "Les vidéos arrivent dans le dossier « Mental d'Empire » du Bureau."
echo "Pour tester tout de suite : bash scripts/lancer.sh video"
echo "Pour arrêter l'automatisation : launchctl unload ~/Library/LaunchAgents/com.mentaldempire.*.plist"
