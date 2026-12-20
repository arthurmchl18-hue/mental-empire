// Analyste hebdomadaire : lit les vidéos produites et les statistiques déposées
// dans data/stats/, puis écrit un bilan (data/analyses/<date>.md) et les consignes
// que le Directeur lira chaque soir (data/consignes.md).
//
//   node pipeline/analyser.mjs
import {readFile, readdir, writeFile, mkdir} from 'node:fs/promises';
import {existsSync} from 'node:fs';
import path from 'node:path';
import './env.mjs';
import {runAgent} from './agent.mjs';
import {analyseSchema} from './schemas.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const date = new Date().toISOString().slice(0, 10);

// Vidéos des 14 derniers jours : titre, date, script.
const videos = [];
const dossierSortie = path.join(ROOT, 'sortie');
if (existsSync(dossierSortie)) {
  for (const id of (await readdir(dossierSortie)).sort().slice(-14)) {
    const f = path.join(dossierSortie, id, 'scenario.json');
    if (!existsSync(f)) continue;
    const s = JSON.parse(await readFile(f, 'utf8'));
    videos.push({id, titre: s.titre, script: s.script});
  }
}
const stats = existsSync(path.join(ROOT, 'data', 'stats'))
  ? (await readdir(path.join(ROOT, 'data', 'stats'))).filter((f) => !f.startsWith('.')).map((f) => `data/stats/${f}`)
  : [];

console.log(`[analyste] ${videos.length} vidéos, ${stats.length} fichiers de stats`);
const a = await runAgent('analyste', {date, videos, fichiers_stats: stats}, analyseSchema, {outils: ['Read', 'Glob']});

const liste = (t) => t.map((x) => `- ${x}`).join('\n');
await mkdir(path.join(ROOT, 'data', 'analyses'), {recursive: true});
await writeFile(
  path.join(ROOT, 'data', 'analyses', `${date}.md`),
  `# Bilan du ${date}\n\n${a.resume}\n\n## Ce qui marche\n${liste(a.ce_qui_marche)}\n\n## Ce qui ne marche pas\n${liste(a.ce_qui_ne_marche_pas)}\n\n## Consignes\n${liste(a.consignes)}\n`,
);
await writeFile(path.join(ROOT, 'data', 'consignes.md'), `# Consignes de l'Analyste (${date})\n\n${liste(a.consignes)}\n`);
if (process.env.DOSSIER_LIVRAISON) await writeFile(path.join(process.env.DOSSIER_LIVRAISON, `bilan-${date}.md`), await readFile(path.join(ROOT, 'data', 'analyses', `${date}.md`)));
console.log(`[analyste] Bilan écrit : data/analyses/${date}.md`);
