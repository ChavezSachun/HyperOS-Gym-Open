import { createHash } from 'node:crypto';
import { lstatSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Plugin } from 'vite';

const logoHash = '54be7dd2282bda491b50bb52ae7818ab21208457fe645f9d843c1f31bd3247b4';
const approved = new Map([
  ['favicon.svg', logoHash],
  ['logo.svg', logoHash],
  ['pwa-512x512.png', '1f9f93ab34ad6088acc11a98fbd6be286eb1d827cd2b4a77cf0c2ac4a60a66e3'],
]);

export function approvedPublicAssets(): Plugin {
  let directory: string;

  return {
    name: 'hyperos-approved-public-assets',
    apply: 'build',
    config: () => ({ build: { copyPublicDir: false } }),
    configResolved(config) {
      directory = config.publicDir;
    },
    buildStart() {
      if (!lstatSync(directory).isDirectory()) {
        this.error('public/ debe ser una carpeta local, sin enlaces.');
      }

      for (const entry of readdirSync(directory, { withFileTypes: true })) {
        if (!entry.isFile() || !approved.has(entry.name)) {
          this.error('Hay una entrada sin aprobar en public/. Revisa la carpeta antes de empaquetar.');
        }
      }

      for (const [fileName, expectedHash] of approved) {
        const file = join(directory, fileName);
        this.addWatchFile(file);
        const bytes = readFileSync(file);
        // Git puede cambiar los finales de línea de los SVG entre Windows y Linux.
        const source = fileName.endsWith('.svg') ? bytes.toString('utf8').replace(/\r\n/g, '\n') : bytes;
        if (createHash('sha256').update(source).digest('hex') !== expectedHash) {
          this.error(`Revisa el contenido de public/${fileName} antes de aprobar el cambio.`);
        }
        this.emitFile({ type: 'asset', fileName, source });
      }
    },
  };
}
