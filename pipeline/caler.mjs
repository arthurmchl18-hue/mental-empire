// Cale chaque plan sur la voix : un plan commence quand son premier mot est prononcé.
import {mots} from './voix.mjs';

const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');

// Vérifie que les `say` mis bout à bout redonnent le script, mot pour mot.
export function verifierCouverture(script, shots) {
  const a = mots(script).map((m) => norm(m.mot)).filter(Boolean);
  const b = shots.flatMap((s) => mots(s.say).map((m) => norm(m.mot))).filter(Boolean);
  if (a.length !== b.length) return `le découpage contient ${b.length} mots, le script ${a.length}`;
  const i = a.findIndex((x, k) => x !== b[k]);
  return i === -1 ? null : `écart au mot ${i + 1} : « ${a[i]} » attendu, « ${b[i]} » trouvé`;
}

export function caler(shots, voix, fps = 30) {
  const temps = voix.mots;
  let k = 0;
  const debuts = shots.map((s) => {
    const n = mots(s.say).length;
    const t = k === 0 ? 0 : temps[Math.min(k, temps.length - 1)].t0;
    k += n;
    return t;
  });
  const total = Math.round(voix.duree * fps);
  const f = debuts.map((t) => Math.round(t * fps));
  return shots.map((s, i) => {
    const fin = i + 1 < shots.length ? f[i + 1] : total;
    const {say, ...reste} = s;
    return {...reste, duration: Math.max(1, fin - f[i]) / fps};
  });
}

// Sous-titres mot à mot : début de chaque mot, en rouge si c'est le `highlight` de son plan.
export function sousTitres(shots, voix) {
  const res = [];
  let k = 0;
  for (const s of shots) {
    for (const m of mots(s.say)) {
      const v = voix.mots[Math.min(k, voix.mots.length - 1)];
      res.push({w: m.mot, t: Number(v.t0.toFixed(3)), ...(s.highlight && m.mot === s.highlight ? {rouge: true} : {})});
      k++;
    }
  }
  return res;
}
