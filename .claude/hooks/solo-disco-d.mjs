// Hook PreToolUse: bloquea acciones que toquen el disco C, lean o copien secretos, o sean destructivas.
// Corre también en modo bypass. Sale con código 2 para bloquear; el texto de stderr le llega a Claude.
let raw = '';
process.stdin.on('data', c => raw += c);
process.stdin.on('end', () => {
  let ev; try { ev = JSON.parse(raw || '{}'); } catch { process.exit(0); }
  const t = ev.tool_input || {};
  const texto = [t.command, t.file_path, t.path, t.notebook_path].filter(Boolean).join(' ');
  if (!texto) process.exit(0);
  const bloquear = msg => { process.stderr.write('Bloqueado por el hook del proyecto: ' + msg); process.exit(2); };

  // 1. Disco C (rutas Windows, estilo Git Bash y carpetas de usuario, que viven en C:)
  if (/(^|[\s"'=(:;,|&>])[cC]:[\\/]/.test(texto) || /(^|[\s"'=(;|&>])\/c\//i.test(texto))
    bloquear('ruta en el disco C. Regla: usar solo D:\\. Si una herramienta necesita C:, anótalo en docs/PENDIENTES.md.');
  if (/%(USERPROFILE|APPDATA|LOCALAPPDATA|HOMEPATH|PROGRAMDATA)%|\$env:(USERPROFILE|APPDATA|LOCALAPPDATA|HOMEPATH)|\$HOME\b|(^|\s)~[\\/]/i.test(texto))
    bloquear('carpeta de usuario (está en C:). Usa D:\\dev-cache o la carpeta del proyecto.');

  // 2. Secretos de firma: no se leen, copian, mueven ni borran. Solo scripts/firmar-apk.ps1 los usa.
  if (/keystore\.properties|\.jks\b|\.keystore\b|mamutherd/i.test(texto)){
    const esFirma = /scripts[\\/]firmar-apk\.ps1/i.test(texto);
    const esLectura = ['Read', 'Write', 'Edit'].includes(ev.tool_name) || /\b(cat|type|Get-Content|gc|more|less|head|tail|Remove-Item|del|rm|Copy-Item|cp|Move-Item|mv|git\s+add)\b/i.test(texto);
    if (!esFirma && esLectura) bloquear('el keystore y sus claves no se leen, copian, borran ni se agregan a git. Para firmar usa scripts/firmar-apk.ps1.');
  }

  // 3. Destructivo
  if (/git\s+push\s+(.*\s)?(--force|-f)\b/.test(texto)) bloquear('force-push prohibido.');
  if (/\b(format|diskpart)\b\s/i.test(texto) && ev.tool_name !== 'Read') bloquear('comando de disco prohibido.');
  if (/git\s+reset\s+--hard/.test(texto)) bloquear('git reset --hard prohibido: haz un commit nuevo que revierta.');

  // 4. Modo nocturno: nada sale del computador y main no se toca.
  if (process.env.FM_NOCTURNO === '1' && ev.tool_name === 'Bash' && t.command){
    const c = t.command;
    if (/\bgit\s+push\b/.test(c)) bloquear('en modo nocturno no se hace push. La persona revisa la rama en la mañana.');
    if (/\bgit\s+(switch|checkout)\s+(-\S+\s+)*(main|master)\b/.test(c)) bloquear('en modo nocturno no se cambia a main. Sigue en la rama nocturno/...');
    if (/\bgit\s+(merge|rebase|branch\s+-D)\b/.test(c)) bloquear('en modo nocturno no se unen, rebasan ni borran ramas.');
    if (/\b(npm\s+publish|gh\s+(release|pr\s+merge)|eas\s+submit|fastlane)\b/.test(c)) bloquear('publicar es irreversible: va a PENDIENTES, "Necesita a la persona".');
  }
  process.exit(0);
});
