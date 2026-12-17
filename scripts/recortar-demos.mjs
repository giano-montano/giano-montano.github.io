// Recorta las capturas de demos: fuera lo que pueda leerse como dato real sin serlo.
// node scripts/recortar-demos.mjs <carpeta-capturas>
import sharp from 'sharp';
const [dir] = process.argv.slice(2);
const out = 'src/assets/medios';
const recortes = {
  guevara: null,
  hack: null,
  narr: null,
  kallpa: { left: 0, top: 0, width: 1600, height: 1010 }, // sin «+10k héroes» ni «50+ mentores» (datos de ejemplo)
  educa: { left: 0, top: 0, width: 1600, height: 1090 }, // sin el nombre del colegio de la demo
};
for (const [k, r] of Object.entries(recortes)) {
  let img = sharp(`${dir}/${k}.png`);
  if (r) img = img.extract(r);
  await img.png().toFile(`${out}/${k}.png`);
}
console.log('listo');
