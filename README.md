# Mental d'Empire

Chaîne vidéo courte 100 % IA : histoires de marques et leçons de mindset, en français.
Tout tourne sur le Mac, sans serveur : Claude Code (abonnement Pro) pour les agents,
ElevenLabs pour la voix, Remotion pour l'animation.

## Installation sur le Mac

```bash
git clone https://github.com/arthurmchl18-hue/mental-empire.git
cd mental-empire
bash scripts/installer-mac.sh
open -e .env      # coller la clé ElevenLabs après ELEVENLABS_API_KEY=
bash scripts/lancer.sh video   # premier essai
```

L'installation programme une vidéo chaque soir à 20 h 30 et le bilan le dimanche à 19 h 30
(`HEURE=21 MINUTE=0 bash scripts/installer-mac.sh` pour changer l'heure).
Les vidéos et leur texte de publication arrivent dans `DOSSIER_LIVRAISON` (par défaut le dossier
« Mental d'Empire » du Bureau). Journaux : `logs/`.

## La chaîne d'agents

| Étape | Fichier | Rôle |
| --- | --- | --- |
| Veilleur | `agents/veilleur.md` | Recherche web d'histoires et lecture des liens de `data/liens.md` |
| Directeur | `agents/directeur.md` | Choix du sujet du soir, brief, ajout d'idées à `data/sujets.md` |
| Scénariste | `agents/scenariste.md` | Script de 170 à 220 mots et accroche |
| Réalisateur | `agents/realisateur.md` | Découpage plan par plan calé sur le texte lu |
| Voix | `pipeline/voix.mjs` | ElevenLabs avec minutage de chaque mot |
| Calage | `pipeline/caler.mjs` | Durée de chaque plan selon la voix |
| Rendu | `src/` | Animation Remotion |
| Contrôleur | `agents/controleur.md` | Vérification, description, hashtags |
| Analyste (dimanche) | `agents/analyste.md` | Lit `data/stats/`, écrit `data/analyses/` et `data/consignes.md` |

- Chaque soir : `node pipeline/fabriquer.mjs` (ou `--sujet "Marque : angle"` pour imposer un sujet).
- Le dimanche : `node pipeline/analyser.mjs`.
- Test sans Claude ni voix : `node pipeline/fabriquer.mjs --scenario stories/dyson-scenario.json --decoupage stories/dyson-decoupage.json`.
- Résultat dans `sortie/<date>/` : `video.mp4` et `publication.txt`.

## Ce qu'Arthur peut déposer

- `data/liens.md` : liens TikTok qui marchent, pour le Veilleur.
- `data/sujets.md` : idées de sujets, une par ligne (`- [ ] Marque : angle`).
- `data/stats/` : captures d'écran de TikTok Studio, pour l'Analyste.
