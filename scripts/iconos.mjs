// Genera favicon.ico (PNG embebido) y apple-touch-icon.png desde favicon.svg.
import sharp from 'sharp';
import { readFileSync, writeFileSync } from 'node:fs';
const svg = readFileSync('public/favicon.svg');
const png32 = await sharp(svg, { density: 384 }).resize(32, 32).png().toBuffer();
const cab = Buffer.alloc(22);
cab.writeUInt16LE(0, 0); cab.writeUInt16LE(1, 2); cab.writeUInt16LE(1, 4);
cab.writeUInt8(32, 6); cab.writeUInt8(32, 7); cab.writeUInt8(0, 8); cab.writeUInt8(0, 9);
cab.writeUInt16LE(1, 10); cab.writeUInt16LE(32, 12); cab.writeUInt32LE(png32.length, 14); cab.writeUInt32LE(22, 18);
writeFileSync('public/favicon.ico', Buffer.concat([cab, png32]));
const toque = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180"><rect width="180" height="180" fill="#0F172A"/><circle cx="90" cy="90" r="38" fill="#5EEAD4"/></svg>');
await sharp(toque).png().toFile('public/apple-touch-icon.png');
console.log('iconos listos');
