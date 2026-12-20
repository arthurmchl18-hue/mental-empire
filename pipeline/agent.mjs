// Lance un agent : Claude Code en mode non interactif (`claude -p`), avec le rôle
// décrit dans agents/<nom>.md et une sortie JSON imposée par un schéma.
// Sur le Mac, `claude` utilise l'abonnement Claude de l'utilisateur.
import {spawn} from 'node:child_process';
import {readFile} from 'node:fs/promises';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');

export async function runAgent(nom, entree, schema, {model = process.env.CLAUDE_MODEL || 'sonnet', outils = []} = {}) {
  const role = await readFile(path.join(ROOT, 'agents', `${nom}.md`), 'utf8');
  const prompt = `${role}\n\n## Entrée\n\n\`\`\`json\n${JSON.stringify(entree, null, 2)}\n\`\`\`\n\nRends uniquement l'objet JSON demandé.`;
  const args = ['-p', '--output-format', 'json', '--model', model, '--json-schema', JSON.stringify(schema)];
  if (outils.length) args.push('--allowedTools', outils.join(','));
  else args.push('--disallowedTools', 'Bash,Edit,Write,NotebookEdit');

  const sortie = await new Promise((resolve, reject) => {
    const p = spawn('claude', args, {cwd: ROOT, stdio: ['pipe', 'pipe', 'pipe']});
    let out = '';
    let err = '';
    p.stdout.on('data', (d) => (out += d));
    p.stderr.on('data', (d) => (err += d));
    p.on('error', reject);
    p.on('close', (code) => (code === 0 ? resolve(out) : reject(new Error(`Agent ${nom} : code ${code}\n${err || out}`))));
    p.stdin.end(prompt);
  });

  const res = JSON.parse(sortie);
  if (res.is_error || res.terminal_reason === 'api_error') throw new Error(`Agent ${nom} : erreur Claude (${res.result ?? res.terminal_reason})`);
  if (res.structured_output) return res.structured_output;
  // Repli : extraire le JSON du texte de réponse.
  const m = String(res.result ?? '').match(/\{[\s\S]*\}/);
  if (!m) throw new Error(`Agent ${nom} : pas de JSON dans la réponse`);
  return JSON.parse(m[0]);
}
