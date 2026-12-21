// Voix off : ElevenLabs (avec le minutage de chaque caractère) ou, sans clé,
// une estimation du minutage pour fabriquer une vidéo muette de test.
import {writeFile} from 'node:fs/promises';

const MOTS_PAR_SECONDE = 2.6;

// Découpe un texte en mots avec leur position dans le texte.
export function mots(texte) {
  const res = [];
  const re = /\S+/g;
  let m;
  while ((m = re.exec(texte))) res.push({mot: m[0], debut: m.index, fin: m.index + m[0].length});
  return res;
}

export async function genererVoix(script, fichierMp3) {
  const cle = process.env.ELEVENLABS_API_KEY;
  const voix = process.env.ELEVENLABS_VOICE_ID || 'chNcgR0wN8kOhhJgnDGM'; // Ben – Podcast documentary
  if (!cle || !voix) {
    // Sans clé : minutage estimé, pas d'audio.
    const ms = mots(script);
    let t = 0.2;
    const temps = ms.map((m) => {
      const duree = Math.max(0.18, m.mot.length / 22 + 0.1) * (2.6 / MOTS_PAR_SECONDE);
      const pause = /[.!?:]$/.test(m.mot) ? 0.35 : /,$/.test(m.mot) ? 0.15 : 0;
      const r = {...m, t0: t, t1: t + duree};
      t += duree + pause;
      return r;
    });
    return {audio: null, mots: temps, duree: t + 0.4};
  }

  const url = `https://api.elevenlabs.io/v1/text-to-speech/${voix}/with-timestamps?output_format=mp3_44100_128`;
  const rep = await fetch(url, {
    method: 'POST',
    headers: {'Content-Type': 'application/json', 'xi-api-key': cle},
    body: JSON.stringify({
      text: script,
      model_id: process.env.ELEVENLABS_MODEL || 'eleven_multilingual_v2',
      // Réglages « conteur intense » : moins de stabilité = plus d'émotion, débit un peu plus rapide.
      voice_settings: {
        stability: Number(process.env.VOIX_STABILITE ?? 0.3),
        similarity_boost: 0.8,
        style: Number(process.env.VOIX_STYLE ?? 0.55),
        speed: Number(process.env.VOIX_VITESSE ?? 1.1),
        use_speaker_boost: true,
      },
    }),
  });
  if (!rep.ok) throw new Error(`ElevenLabs : ${rep.status} ${await rep.text()}`);
  const data = await rep.json();
  await writeFile(fichierMp3, Buffer.from(data.audio_base64, 'base64'));

  // Minutage par mot à partir du minutage par caractère.
  const al = data.alignment;
  const texte = al.characters.join('');
  const temps = mots(texte).map((m) => ({
    ...m,
    t0: al.character_start_times_seconds[m.debut],
    t1: al.character_end_times_seconds[m.fin - 1],
  }));
  const duree = al.character_end_times_seconds.at(-1) + 0.6;
  return compacter({audio: fichierMp3, mots: temps, duree});
}

// Raccourcit les blancs entre les mots (rythme plus serré) et recale le minutage.
// L'audio n'est pas modifié : on garde la liste des morceaux à jouer, et le moteur
// d'animation enchaîne ces morceaux (`segments` : début, fin dans le fichier, en secondes).
export function compacter(voix, {maxPause = 0.12, maxFinPhrase = 0.22} = {}) {
  const m = voix.mots;
  const garder = [];
  let debut = Math.max(0, m[0].t0 - 0.05);
  for (let i = 0; i < m.length - 1; i++) {
    const max = /[.!?:]$/.test(m[i].mot) ? maxFinPhrase : maxPause;
    const trou = m[i + 1].t0 - m[i].t1;
    if (trou > max + 0.03) {
      garder.push([debut, m[i].t1 + max / 2]);
      debut = m[i + 1].t0 - max / 2;
    }
  }
  garder.push([debut, m.at(-1).t1 + 0.5]);
  // Nouveau temps = ancien temps moins tout ce qui a été coupé avant.
  const decale = (t) => {
    let enleve = garder[0][0];
    for (let j = 1; j < garder.length && garder[j][0] <= t; j++) enleve += garder[j][0] - garder[j - 1][1];
    return t - enleve;
  };
  return {
    ...voix,
    segments: garder.map(([a, b]) => [Number(a.toFixed(3)), Number(b.toFixed(3))]),
    mots: m.map((x) => ({...x, t0: decale(x.t0), t1: decale(x.t1)})),
    duree: garder.reduce((acc, [x, y]) => acc + (y - x), 0) + 0.3,
  };
}
