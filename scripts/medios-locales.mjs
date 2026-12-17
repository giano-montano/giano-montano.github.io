// Recorta medios que ya existen en otros repos de Giano (públicos) a regiones legibles.
// node scripts/medios-locales.mjs <ruta-repo-infoknows>
import sharp from 'sharp';
import { join } from 'node:path';
const [repo] = process.argv.slice(2);
const out = 'src/assets/medios';
const cap = (f) => join(repo, 'docs/r6/capturas', f);
await sharp(cap('D2-que-necesitas-antes.png')).extract({ left: 1041, top: 240, width: 399, height: 530 }).png().toFile(`${out}/infoknows-antes.png`);
await sharp(cap('D4-camino-hasta-aqui-por-curso.png')).extract({ left: 0, top: 56, width: 1040, height: 644 }).png().toFile(`${out}/infoknows-camino.png`);
await sharp(join(repo, 'docs/architecture/images/containers.png')).flatten({ background: '#0F172A' }).resize({ width: 2400 }).png().toFile(`${out}/infoknows-c4.png`);
console.log('listo');
