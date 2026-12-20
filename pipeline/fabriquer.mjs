#!/usr/bin/env node
// Fabrique la vidéo du jour, de bout en bout :
// sujet → Scénariste → Réalisateur → voix → calage → rendu → Contrôleur → dossier de sortie.
//
//   node pipeline/fabriquer.mjs                      sujet suivant de data/sujets.md
//   node pipeline/fabriquer.mjs --sujet "Nike : ..."  sujet imposé
//   node pipeline/fabriquer.mjs --scenario f.json --decoupage g.json   sans appeler Claude (test)
import {execFileSync} from 'node:child_process';
import {mkdir, readFile, writeFile, copyFile} from 'node:fs/promises';
import {existsSync} from 'node:fs';
import path from 'node:path';
import {runAgent} from './agent.mjs';
import {scenarioSchema, decoupageSchema, controleSchema} from './schemas.mjs';
import {genererVoix} from './voix.mjs';
import {caler, verifierCouverture} from './caler.mjs';
import {verifierDecoupage} from './verifier.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const arg = (nom) => {
  const i = process.argv.indexOf(`--${nom}`);
  return i > -1 ? process.argv[i + 1] : undefined;
};
const log = (...m) => console.log(`[${new Date().toLocaleTimeString('fr-FR')}]`, ...m);

// Charge les variables du fichier .env (clés ElevenLabs), s'il existe.
if (existsSync(path.join(ROOT, '.env'))) {
  for (const l of (await readFile(path.join(ROOT, '.env'), 'utf8')).split('\n')) {
    const m = l.match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}

async function sujetSuivant() {
  const f = path.join(ROOT, 'data', 'sujets.md');
  const lignes = (await readFile(f, 'utf8')).split('\n');
  const i = lignes.findIndex((l) => l.startsWith('- [ ] '));
  if (i === -1) throw new Error('Plus aucun sujet libre dans data/sujets.md');
  return {sujet: lignes[i].slice(6).trim(), marquer: async () => {
    lignes[i] = lignes[i].replace('- [ ] ', `- [x] (${id}) `);
    await writeFile(f, lignes.join('\n'));
  }};
}

const id = new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');
const sortie = path.join(ROOT, 'sortie', id);
const publicRun = path.join(ROOT, 'public', 'runs', id);
await mkdir(sortie, {recursive: true});
await mkdir(publicRun, {recursive: true});

// 1. Sujet et script
let scenario;
let marquer = async () => {};
if (arg('scenario')) scenario = JSON.parse(await readFile(arg('scenario'), 'utf8'));
else {
  const s = arg('sujet') ? {sujet: arg('sujet')} : await sujetSuivant();
  marquer = s.marquer ?? marquer;
  log('Sujet :', s.sujet);
  scenario = await runAgent('scenariste', {sujet: s.sujet}, scenarioSchema);
}
await writeFile(path.join(sortie, 'scenario.json'), JSON.stringify(scenario, null, 2));
log('Script :', scenario.titre, `(${scenario.script.split(/\s+/).length} mots)`);

// 2. Découpage, avec une seconde chance si le découpage ne colle pas au script
let decoupage;
if (arg('decoupage')) decoupage = JSON.parse(await readFile(arg('decoupage'), 'utf8'));
else {
  decoupage = await runAgent('realisateur', scenario, decoupageSchema);
  const pb = [verifierCouverture(scenario.script, decoupage.shots), ...verifierDecoupage(decoupage.shots)].filter(Boolean);
  if (pb.length) {
    log('Découpage à corriger :', pb.join(' ; '));
    decoupage = await runAgent('realisateur', {...scenario, corrections: pb, precedent: decoupage}, decoupageSchema);
  }
}
const pbs = [verifierCouverture(scenario.script, decoupage.shots), ...verifierDecoupage(decoupage.shots)].filter(Boolean);
if (pbs.length) log('Alertes découpage :', pbs.join(' ; '));
await writeFile(path.join(sortie, 'decoupage.json'), JSON.stringify(decoupage, null, 2));

// 3. Voix et calage des plans
const voix = await genererVoix(scenario.script, path.join(publicRun, 'voix.mp3'));
log(voix.audio ? 'Voix générée' : 'Pas de clé ElevenLabs : minutage estimé, vidéo muette', `(${voix.duree.toFixed(1)} s)`);
const storyboard = {
  title: scenario.titre,
  fps: 30,
  audio: voix.audio ? `runs/${id}/voix.mp3` : undefined,
  shots: caler(decoupage.shots, voix),
};
const fichierSb = path.join(sortie, 'storyboard.json');
await writeFile(fichierSb, JSON.stringify({storyboard}, null, 2));

// 4. Rendu
const mp4 = path.join(sortie, 'video.mp4');
log('Rendu en cours…');
const navigateur = process.env.CHROME_PATH ? ['--browser-executable', process.env.CHROME_PATH] : [];
execFileSync('npx', ['remotion', 'render', 'src/index.tsx', 'Video', mp4, `--props=${fichierSb}`, '--crf=22', ...navigateur], {cwd: ROOT, stdio: 'inherit'});

// 5. Contrôle et texte de publication
const rapport = {duree_secondes: Number(voix.duree.toFixed(1)), plans: storyboard.shots.length, alertes: pbs, voix: Boolean(voix.audio)};
let controle;
if (arg('scenario')) controle = {ok: pbs.length === 0, problemes: pbs, description: scenario.lecon, hashtags: ['#mentaldempire', '#motivation', '#business'], son_conseille: 'piano sombre et lent'};
else controle = await runAgent('controleur', {scenario, decoupage, rapport}, controleSchema);
await writeFile(path.join(sortie, 'controle.json'), JSON.stringify(controle, null, 2));
await writeFile(
  path.join(sortie, 'publication.txt'),
  `${controle.ok ? 'PRÊTE À PUBLIER' : 'À VÉRIFIER : ' + controle.problemes.join(' ; ')}\n\n` +
    `Titre : ${scenario.titre}\n\nDescription :\n${controle.description}\n\n${controle.hashtags.join(' ')}\n\n` +
    `Son conseillé : ${controle.son_conseille}\nDurée : ${rapport.duree_secondes} s\n\nSources :\n- ${scenario.sources.join('\n- ')}\n`,
);

// 6. Copie vers le dossier de livraison (synchronisé avec le téléphone), si configuré
if (process.env.DOSSIER_LIVRAISON) {
  await mkdir(process.env.DOSSIER_LIVRAISON, {recursive: true});
  await copyFile(mp4, path.join(process.env.DOSSIER_LIVRAISON, `${id}.mp4`));
  await copyFile(path.join(sortie, 'publication.txt'), path.join(process.env.DOSSIER_LIVRAISON, `${id}.txt`));
}
await marquer();
log('Terminé :', sortie);
