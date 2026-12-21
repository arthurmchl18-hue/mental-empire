#!/usr/bin/env node
// Fabrique la vidéo du jour, de bout en bout :
// Veilleur → Directeur → Scénariste → Réalisateur → voix → calage → rendu → Contrôleur → livraison.
//
//   node pipeline/fabriquer.mjs                      veille, choix du Directeur, puis tout le reste
//   node pipeline/fabriquer.mjs --sujet "Nike : ..."  sujet imposé
//   node pipeline/fabriquer.mjs --scenario f.json --decoupage g.json   sans appeler Claude (test)
import {execFileSync} from 'node:child_process';
import {mkdir, readFile, writeFile, copyFile} from 'node:fs/promises';
import {existsSync} from 'node:fs';
import path from 'node:path';
import './env.mjs';
import {runAgent} from './agent.mjs';
import {scenarioSchema, decoupageSchema, controleSchema, veilleSchema, directeurSchema, MOTIFS} from './schemas.mjs';
import {lireBacklog, mettreAJour} from './backlog.mjs';
import {genererVoix} from './voix.mjs';
import {caler, verifierCouverture, sousTitres} from './caler.mjs';
import {readdirSync} from 'node:fs';
import {verifierDecoupage} from './verifier.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const arg = (nom) => {
  const i = process.argv.indexOf(`--${nom}`);
  return i > -1 ? process.argv[i + 1] : undefined;
};
const log = (...m) => console.log(`[${new Date().toLocaleTimeString('fr-FR')}]`, ...m);

// Musique de fond : un fichier au hasard dans public/musique (Arthur peut y déposer les siens).
function choisirMusique() {
  const dossier = path.join(ROOT, 'public', 'musique');
  const l = existsSync(dossier) ? readdirSync(dossier).filter((f) => /\.(mp3|m4a|wav)$/i.test(f)) : [];
  return l.length ? `musique/${l[Math.floor(Math.random() * l.length)]}` : undefined;
}

const id = new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');
let marquer = async () => {};
const sortie = path.join(ROOT, 'sortie', id);
const publicRun = path.join(ROOT, 'public', 'runs', id);
await mkdir(sortie, {recursive: true});
await mkdir(publicRun, {recursive: true});

// 1. Veille, choix du sujet et script
let scenario;
let directeur = null;
if (arg('scenario')) scenario = JSON.parse(await readFile(arg('scenario'), 'utf8'));
else {
  const backlog = await lireBacklog();
  let sujet = arg('sujet');
  let brief = '';
  if (!sujet) {
    let veille = {propositions: [], tendances: [], notes_liens: []};
    try {
      const liens = await readFile(path.join(ROOT, 'data', 'liens.md'), 'utf8').catch(() => '');
      log('Veilleur : recherche de sujets…');
      veille = await runAgent(
        'veilleur',
        {date: new Date().toLocaleDateString('fr-FR', {dateStyle: 'full'}), deja_traites: backlog.traites, en_attente: backlog.libres.slice(0, 15), liens},
        veilleSchema,
        {outils: ['WebSearch', 'WebFetch']},
      );
      await writeFile(path.join(ROOT, 'data', 'veille', `${id}.json`), JSON.stringify(veille, null, 2));
    } catch (e) {
      log('Veille impossible, on continue sans :', e.message.split('\n')[0]);
    }
    const consignes = await readFile(path.join(ROOT, 'data', 'consignes.md'), 'utf8').catch(() => '');
    directeur = await runAgent('directeur', {veille, en_attente: backlog.libres.slice(0, 15), deja_traites: backlog.traites.slice(-10), consignes}, directeurSchema);
    sujet = directeur.sujet;
    brief = directeur.brief;
    log('Directeur :', directeur.rapport);
  }
  log('Sujet :', sujet);
  scenario = await runAgent('scenariste', {sujet, brief}, scenarioSchema);
  marquer = () => mettreAJour(sujet, id, directeur?.a_ajouter ?? []);
}
await writeFile(path.join(sortie, 'scenario.json'), JSON.stringify(scenario, null, 2));
log('Script :', scenario.titre, `(${scenario.script.split(/\s+/).length} mots)`);

// 2. Découpage, avec une seconde chance si le découpage ne colle pas au script
let decoupage;
if (arg('decoupage')) decoupage = JSON.parse(await readFile(arg('decoupage'), 'utf8'));
else {
  decoupage = await runAgent('realisateur', {...scenario, motifs: MOTIFS}, decoupageSchema);
  const pb = [verifierCouverture(scenario.script, decoupage.shots), ...verifierDecoupage(decoupage.shots)].filter(Boolean);
  if (pb.length) {
    log('Découpage à corriger :', pb.join(' ; '));
    decoupage = await runAgent('realisateur', {...scenario, motifs: MOTIFS, corrections: pb, precedent: decoupage}, decoupageSchema);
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
  segments: voix.segments,
  musique: choisirMusique(),
  mots: sousTitres(decoupage.shots, voix),
  shots: caler(decoupage.shots, voix),
};
const fichierSb = path.join(sortie, 'storyboard.json');
await writeFile(fichierSb, JSON.stringify({storyboard}, null, 2));

// 4. Rendu
const mp4 = path.join(sortie, 'video.mp4');
log('Rendu en cours…');
const navigateur = process.env.CHROME_PATH ? ['--browser-executable', process.env.CHROME_PATH] : [];
const gl = ['--gl', process.env.REMOTION_GL || (process.platform === 'darwin' ? 'angle' : 'swangle')];
execFileSync('npx', ['remotion', 'render', 'src/index.tsx', 'Video', mp4, `--props=${fichierSb}`, '--crf=22', ...gl, ...navigateur], {cwd: ROOT, stdio: 'inherit'});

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
    `Son conseillé : ${controle.son_conseille}\nDurée : ${rapport.duree_secondes} s\n\n` +
    (directeur ? `Choix du Directeur : ${directeur.rapport}\n\n` : '') +
    `Sources :\n- ${scenario.sources.join('\n- ')}\n`,
);

// 6. Copie vers le dossier de livraison (synchronisé avec le téléphone), si configuré
if (process.env.DOSSIER_LIVRAISON) {
  await mkdir(process.env.DOSSIER_LIVRAISON, {recursive: true});
  await copyFile(mp4, path.join(process.env.DOSSIER_LIVRAISON, `${id}.mp4`));
  await copyFile(path.join(sortie, 'publication.txt'), path.join(process.env.DOSSIER_LIVRAISON, `${id}.txt`));
}
await marquer();
log('Terminé :', sortie);
