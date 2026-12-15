import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'www');
const modPath = path.join(root, 'vendor', 'three.module.js');
const globPath = path.join(root, 'vendor', 'three.global.js');

if (fs.existsSync(modPath)) {
  const src = fs.readFileSync(modPath, 'utf8');
  const idx = src.lastIndexOf('export{');
  if (idx > 0) {
    const body = src.slice(0, idx);
    const tail = src.slice(idx + 7).replace(/\}\s*;?\s*$/, '');
    const pairs = tail.split(',').map(s => {
      const m = s.trim().match(/^(\S+)\s+as\s+(\S+)$/);
      return m ? `${m[2]}:${m[1]}` : `${s.trim()}:${s.trim()}`;
    });
    const outJs = `window.THREE=(function(){"use strict";\n${body}\nreturn{${pairs.join(',')}};\n})();\n`;
    if (!fs.existsSync(globPath) || fs.readFileSync(globPath, 'utf8') !== outJs) {
      fs.writeFileSync(globPath, outJs);
      console.log('Generated vendor/three.global.js');
    }
  }
}

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

for (const rel of ['index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'vendor', 'art']) {
  const src = path.join(root, rel);
  if (!fs.existsSync(src)) continue;
  fs.cpSync(src, path.join(out, rel), { recursive: true });
}

console.log('Built web bundle in www/');
