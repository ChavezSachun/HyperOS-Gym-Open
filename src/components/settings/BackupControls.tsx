import { useRef, useState } from 'react';
import { Capacitor, registerPlugin } from '@capacitor/core';
import { ClipboardPaste, Copy, Download, Upload } from 'lucide-react';
import { exportDatabaseToJSON, importDatabaseFromJSON } from '../../db';

const nativeBackup = registerPlugin<{
  save(options: { filename: string; text: string }): Promise<{ saved: boolean }>;
  copy(options: { text: string }): Promise<void>;
  paste(): Promise<{ text: string }>;
}>('GymBackup');

export function BackupControls({ filesOnly = false, onRestored }: {
  filesOnly?: boolean;
  onRestored: () => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [manualText, setManualText] = useState<string | null>(null);
  const android = Capacitor.getPlatform() === 'android';
  const buttonClass = 'flex items-center justify-center gap-2 rounded-2xl border border-zinc-800 bg-zinc-950 p-3.5 text-xs font-bold text-zinc-200 hover:bg-zinc-800 disabled:opacity-50';

  async function run(action: () => Promise<void>, failure: string) {
    setBusy(true);
    setMessage('');
    try { await action(); }
    catch { setMessage(failure); }
    finally { setBusy(false); }
  }

  async function restore(text: string) {
    try {
      const restored = await importDatabaseFromJSON(text, () =>
        window.confirm('¿Restaurar este respaldo y reemplazar los datos locales incluidos en él?'));
      if (!restored) return;
    } catch (error) {
      setMessage(error instanceof TypeError || error instanceof SyntaxError
        ? 'El contenido no es un respaldo JSON válido de HyperOS.'
        : 'No se pudo completar la restauración. Revisa el archivo y el espacio disponible.');
      return;
    }
    setManualText(null);
    window.alert('Respaldo restaurado.');
    onRestored();
  }

  async function exportFile() {
    const text = await exportDatabaseToJSON();
    const filename = 'HyperOS_Respaldo_' + new Date().toISOString().slice(0, 10) + '.json';
    if (android) {
      const { saved } = await nativeBackup.save({ filename, text });
      setMessage(saved ? 'Archivo JSON guardado.' : 'Exportación cancelada.');
      return;
    }
    const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    try { link.click(); setMessage('Descarga del JSON iniciada.'); }
    finally { link.remove(); window.setTimeout(() => URL.revokeObjectURL(url), 30000); }
  }

  async function copy() {
    const text = await exportDatabaseToJSON();
    if (android) await nativeBackup.copy({ text });
    else await navigator.clipboard.writeText(text);
    setMessage('Respaldo copiado al portapapeles.');
  }

  async function paste() {
    let text = '';
    try { text = android ? (await nativeBackup.paste()).text : await navigator.clipboard.readText(); }
    catch { /* The editable field below also works when automatic reading is denied. */ }
    if (text.trim()) { await restore(text); return; }
    setManualText('');
    setMessage('Pega el texto del respaldo en el campo.');
  }

  return <div className="space-y-3">
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {!filesOnly && <>
        <button type="button" disabled={busy} className={buttonClass} onClick={() => run(copy, 'No se pudo copiar. Puedes exportar el archivo JSON.')}><Copy size={16} />Copiar al portapapeles</button>
        <button type="button" disabled={busy} className={buttonClass} onClick={() => run(paste, 'No se pudo pegar el respaldo.')}><ClipboardPaste size={16} />Pegar desde el portapapeles</button>
      </>}
      <button type="button" disabled={busy} className={buttonClass} onClick={() => run(exportFile, 'No se pudo guardar el respaldo. Intenta elegir otra ubicación.')}><Download size={16} />Exportar archivo JSON</button>
      <button type="button" disabled={busy} className={buttonClass} onClick={() => input.current?.click()}><Upload size={16} />Importar archivo JSON</button>
      <input ref={input} hidden type="file" accept=".json,application/json" onChange={event => {
        const file = event.currentTarget.files?.[0];
        event.currentTarget.value = '';
        if (file) void run(async () => restore(await file.text()), 'No se pudo leer el archivo seleccionado.');
      }} />
    </div>
    {manualText !== null && <div className="space-y-2">
      <textarea aria-label="Texto JSON del respaldo" placeholder="Pega aquí el JSON" autoFocus value={manualText} onChange={e => setManualText(e.target.value)} className="w-full rounded-xl bg-zinc-900 p-3 text-xs text-zinc-100" />
      <button type="button" className={buttonClass} disabled={busy || !manualText.trim()} onClick={() => run(() => restore(manualText), 'No se pudo restaurar el texto.')}>Restaurar texto pegado</button>
      <button type="button" className={buttonClass} disabled={busy} onClick={() => { setManualText(null); setMessage(''); }}>Cancelar</button>
    </div>}
    {message && <p role="status" className="text-sm text-zinc-300">{message}</p>}
  </div>;
}
