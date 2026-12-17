// Hook SessionStart: da contexto mínimo (pocos tokens): rama, cambios sin commit y las primeras tareas pendientes.
import { readFileSync, existsSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { join } from 'node:path';
const raiz = process.env.CLAUDE_PROJECT_DIR || process.cwd();
const sh = c => { try { return execSync(c, { cwd: raiz, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch { return ''; } };
const out = [];
if (!/^[dD]:/.test(raiz)) out.push(`ALERTA: el proyecto está en ${raiz}. Debe estar en D:\\repos\\pincart. No trabajes hasta moverlo.`);
const rama = sh('git rev-parse --abbrev-ref HEAD'); const cambios = sh('git status --porcelain').split('\n').filter(Boolean).length;
if (rama) out.push(`Rama: ${rama}. Archivos con cambios sin commit: ${cambios}.`);
const p = join(raiz, 'docs', 'PENDIENTES.md');
if (existsSync(p)){
  const tareas = readFileSync(p, 'utf8').split('\n').filter(l => /^- \[ \]/.test(l)).slice(0, 5);
  if (tareas.length) out.push('Próximas tareas (docs/PENDIENTES.md):\n' + tareas.join('\n'));
}
if (process.env.FM_NOCTURNO === '1') out.push('MODO NOCTURNO: no preguntes; decide, anota en docs/BITACORA.md y sigue. Lo irreversible va a PENDIENTES.');
console.log(out.join('\n'));
