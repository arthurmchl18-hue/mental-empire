# Mental d'Empire

Chaîne vidéo courte 100 % IA : histoires de marques et leçons de mindset, en français.

## État actuel

- Modèle d'animation (Remotion) : fonds animés, texte cinétique, scènes illustrées, silhouette, compteurs.
- Découpage d'exemple : `stories/airbnb-test.json`.
- Photos de profil : compositions `Avatar*` (`src/AvatarOptions.tsx`).

## Fabriquer une vidéo

```bash
npm install
npx remotion render src/index.tsx Video out/video.mp4
```

## Prochaines étapes

1. Agent script et découpage plan par plan (JSON au format de `src/storyboard.ts`).
2. Voix ElevenLabs et sous-titres synchronisés.
3. Contrôle qualité, description et hashtags.
4. Lancement automatique chaque soir sur le Mac.

## La chaîne d'agents

| Étape | Fichier | Rôle |
| --- | --- | --- |
| Scénariste | `agents/scenariste.md` | Script de 170 à 220 mots et accroche |
| Réalisateur | `agents/realisateur.md` | Découpage plan par plan calé sur le texte lu |
| Voix | `pipeline/voix.mjs` | ElevenLabs avec minutage de chaque mot |
| Calage | `pipeline/caler.mjs` | Durée de chaque plan selon la voix |
| Rendu | `src/` | Animation Remotion |
| Contrôleur | `agents/controleur.md` | Vérification, description, hashtags |

Commande unique : `node pipeline/fabriquer.mjs` (sujet suivant de `data/sujets.md`).
Test sans Claude ni voix : `node pipeline/fabriquer.mjs --scenario stories/dyson-scenario.json --decoupage stories/dyson-decoupage.json`.
Résultat dans `sortie/<date>/` : `video.mp4` et `publication.txt`.
