// Vérifications techniques du découpage, sans IA : renvoie la liste des problèmes.
const MAX = {word: 12, spotlight: 10, label: 6, title: 20};

export function verifierDecoupage(shots) {
  const pb = [];
  shots.forEach((s, i) => {
    const n = `plan ${i + 1} (${s.type})`;
    if (!s.say?.trim()) pb.push(`${n} : « say » vide`);
    if (s.type === 'word' || s.type === 'spotlight') {
      if (!s.text) pb.push(`${n} : « text » manquant`);
      else if (s.text.length > MAX[s.type]) pb.push(`${n} : « ${s.text} » dépasse ${MAX[s.type]} caractères`);
    }
    if (s.type === 'statement') {
      if (!s.text) pb.push(`${n} : « text » manquant`);
      else {
        if (s.text.split(/\s+/).length > 10) pb.push(`${n} : plus de 10 mots`);
        if (s.highlight && !s.text.split(/\s+/).includes(s.highlight)) pb.push(`${n} : « ${s.highlight} » n'est pas un mot exact du texte`);
      }
    }
    if (s.type === 'grid' && (!s.title || s.title.length > MAX.title)) pb.push(`${n} : « title » manquant ou trop long`);
    if (s.type === 'counter' && (typeof s.to !== 'number' || typeof s.from !== 'number')) pb.push(`${n} : « from »/« to » manquants`);
    if (s.type === 'ring' && (!s.label || s.label.length > MAX.label)) pb.push(`${n} : « label » manquant ou trop long`);
  });
  return pb;
}
