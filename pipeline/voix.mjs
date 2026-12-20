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
      voice_settings: {stability: 0.45, similarity_boost: 0.8, style: 0.35, use_speaker_boost: true},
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
  return {audio: fichierMp3, mots: temps, duree};
}
