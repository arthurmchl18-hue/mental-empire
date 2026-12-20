// Liste des sujets (data/sujets.md) : lecture, marquage des sujets traités, ajouts.
import {readFile, writeFile} from 'node:fs/promises';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const FICHIER = path.join(ROOT, 'data', 'sujets.md');
const marque = (s) => s.split(':')[0].trim().toLowerCase();

export async function lireBacklog() {
  const lignes = (await readFile(FICHIER, 'utf8')).split('\n');
  const libres = lignes.filter((l) => l.startsWith('- [ ] ')).map((l) => l.slice(6).trim());
  const traites = lignes.filter((l) => l.startsWith('- [x] ')).map((l) => l.replace(/^- \[x\] (\([^)]*\) )?/, '').trim());
  return {libres, traites};
}

// Marque le sujet comme traité (ou l'ajoute comme traité s'il n'était pas dans la liste),
// puis ajoute les nouvelles idées non encore présentes.
export async function mettreAJour(sujet, id, aAjouter = []) {
  const lignes = (await readFile(FICHIER, 'utf8')).replace(/\s+$/, '').split('\n');
  const i = lignes.findIndex((l) => l.startsWith('- [ ] ') && (l.slice(6).trim() === sujet || marque(l.slice(6)) === marque(sujet)));
  if (i > -1) lignes[i] = lignes[i].replace('- [ ] ', `- [x] (${id}) `);
  else lignes.push(`- [x] (${id}) ${sujet}`);
  const connues = new Set(lignes.filter((l) => l.startsWith('- [')).map((l) => marque(l.replace(/^- \[.\] (\([^)]*\) )?/, ''))));
  for (const s of aAjouter) if (!connues.has(marque(s))) lignes.push(`- [ ] ${s}`);
  await writeFile(FICHIER, lignes.join('\n') + '\n');
}
