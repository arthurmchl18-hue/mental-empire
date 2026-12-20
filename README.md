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
