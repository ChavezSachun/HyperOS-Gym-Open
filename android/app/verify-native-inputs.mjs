import { createHash } from 'node:crypto';
import { lstatSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';

const root = fileURLToPath(new URL('../../', import.meta.url));
const app = join(root, 'android', 'app');
const cordova = join(root, 'android', 'capacitor-cordova-android-plugins');

function fail(message) {
  throw new Error(`Empaquetado Android bloqueado. ${message}`);
}

function inspect(path, missingAllowed = false) {
  const stat = lstatSync(path, { throwIfNoEntry: false });
  if (!stat && missingAllowed) return;
  if (!stat || stat.isSymbolicLink() || !(stat.isFile() || stat.isDirectory())) {
    fail(`Entrada ausente, enlazada o especial: ${path}`);
  }
  return stat;
}

function inventory(directory, prefix = '') {
  const paths = [];
  if (!inspect(directory).isDirectory()) fail(`Se esperaba un directorio: ${directory}`);
  for (const name of readdirSync(directory)) {
    const full = join(directory, name);
    const relative = prefix + name;
    if (inspect(full).isDirectory()) paths.push(...inventory(full, relative + '/'));
    else paths.push(relative);
  }
  return paths;
}

function digest(path, normalizeText = false) {
  const bytes = readFileSync(path);
  return createHash('sha256').update(normalizeText ? bytes.toString('utf8').replace(/\r\n/g, '\n') : bytes).digest('hex');
}

function json(path) {
  if (!inspect(path).isFile()) fail(`Se esperaba un JSON: ${path}`);
  return JSON.parse(readFileSync(path, 'utf8').replace(/^\uFEFF/, ''));
}

function checkInventory(base, expected) {
  const remaining = new Set(expected.keys());
  for (const path of inventory(base)) {
    const check = expected.get(path);
    if (!check) fail(`Archivo sin aprobar: ${path}`);
    check(join(base, path));
    remaining.delete(path);
  }
  if (remaining.size) fail(`Falta ${remaining.values().next().value}. Revisa los recursos y ejecuta npm run apk:sync.`);
}

function withHash(hash, normalizeText = false) {
  return path => {
    if (digest(path, normalizeText) !== hash) fail(`Cambió un recurso aprobado: ${path}`);
  };
}

function emptyFile(path) {
  if (inspect(path).size !== 0) fail(`Se esperaba un archivo vacío: ${path}`);
}

function sameJson(expected) {
  return path => {
    if (!isDeepStrictEqual(json(path), expected)) fail(`Configuración sincronizada inesperada: ${path}`);
  };
}

// Capacitor 8 sin plugins Cordova genera un manifiesto mínimo y dos archivos JS vacíos.
const cordovaManifest = '2e3e383475f0e6cb76f0a7b46017a546663fba8e5bd1ef2a537412afac2ee9b5';
const cordovaConfig = 'e9dcda493e663c5c4db9e3cb3bd968477a6e90aa8840bcbba40d72ed54b767ce';
inspect(cordova);
checkInventory(join(cordova, 'src'), new Map([
  ['main/AndroidManifest.xml', withHash(cordovaManifest, true)],
  ['main/java/.gitkeep', emptyFile],
  ['main/res/.gitkeep', withHash('01ba4719c80b6fe911b091a7c05124b64eeece964e09c058ef8f9805daca546b', true)],
]));

for (const path of [join(app, 'libs'), join(cordova, 'libs')]) {
  if (inspect(path, true) && inventory(path).length) fail('Hay bibliotecas locales sin aprobar.');
}
if (inspect(join(app, 'google-services.json'), true)) fail('Configuración de Google Services sin aprobar.');

const expected = new Map();
for (const [path, hash] of Object.entries(json(join(app, 'approved-native-inputs.json')))) {
  expected.set(path, withHash(hash, /\.(xml|java)$/.test(path)));
}
const assets = 'main/assets/';
expected.set('main/res/xml/config.xml', withHash(cordovaConfig, true));
expected.set(assets + 'capacitor.config.json', sameJson(json(join(root, 'capacitor.config.json'))));
expected.set(assets + 'capacitor.plugins.json', sameJson([]));
expected.set(assets + 'public/cordova.js', emptyFile);
expected.set(assets + 'public/cordova_plugins.js', emptyFile);

// Los nombres de los chunks cambian con Vite. Cada copia debe coincidir byte a byte con dist/.
const fixedWebFiles = new Set(['index.html', 'favicon.svg', 'logo.svg', 'pwa-512x512.png', 'sw.js']);
const dist = join(root, 'dist');
const webFiles = inventory(dist);
for (const name of fixedWebFiles) {
  if (!webFiles.includes(name)) fail(`Falta dist/${name}. Ejecuta npm run apk:sync.`);
}
for (const name of webFiles) {
  if (!fixedWebFiles.has(name) && !/^assets\/[\w-]+-[\w-]{8}\.(js|css)$/.test(name)) {
    fail(`Recurso web sin aprobar: ${name}`);
  }
  expected.set(assets + 'public/' + name, withHash(digest(join(dist, name))));
}

checkInventory(join(app, 'src'), expected);
