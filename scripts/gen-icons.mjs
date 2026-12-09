import fs from 'fs';
import { createCanvas } from 'canvas';

const sizes = [192, 512];
const BG = '#1B5E20';

for (const size of sizes) {
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');

  // Background
  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, size, size);

  // Mosque dome shape
  const cx = size / 2;
  const cy = size * 0.42;
  const r = size * 0.28;

  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(cx, cy, r, Math.PI, 0);
  ctx.lineTo(cx + r, size * 0.72);
  ctx.lineTo(cx - r, size * 0.72);
  ctx.closePath();
  ctx.fill();

  // Crescent
  const moonR = size * 0.09;
  const moonCx = cx;
  const moonCy = cy - r + moonR * 0.5;
  ctx.fillStyle = '#FFC107';
  ctx.beginPath();
  ctx.arc(moonCx, moonCy, moonR, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = BG;
  ctx.beginPath();
  ctx.arc(moonCx + moonR * 0.35, moonCy - moonR * 0.15, moonR * 0.8, 0, Math.PI * 2);
  ctx.fill();

  // Door
  const doorW = size * 0.12;
  const doorH = size * 0.18;
  ctx.fillStyle = BG;
  ctx.beginPath();
  ctx.arc(cx, size * 0.72 - doorH, doorW / 2, Math.PI, 0);
  ctx.lineTo(cx + doorW / 2, size * 0.72);
  ctx.lineTo(cx - doorW / 2, size * 0.72);
  ctx.closePath();
  ctx.fill();

  const buf = canvas.toBuffer('image/png');
  fs.writeFileSync(`public/icons/icon-${size}.png`, buf);
  console.log(`Created icon-${size}.png`);
}

// Maskable (same but with more padding)
{
  const size = 512;
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, size, size);

  const pad = size * 0.1;
  const inner = size - pad * 2;
  const cx = size / 2;
  const cy = pad + inner * 0.42;
  const r = inner * 0.25;

  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(cx, cy, r, Math.PI, 0);
  ctx.lineTo(cx + r, pad + inner * 0.68);
  ctx.lineTo(cx - r, pad + inner * 0.68);
  ctx.closePath();
  ctx.fill();

  const moonR = inner * 0.08;
  const moonCx = cx;
  const moonCy = cy - r + moonR * 0.5;
  ctx.fillStyle = '#FFC107';
  ctx.beginPath();
  ctx.arc(moonCx, moonCy, moonR, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = BG;
  ctx.beginPath();
  ctx.arc(moonCx + moonR * 0.35, moonCy - moonR * 0.15, moonR * 0.8, 0, Math.PI * 2);
  ctx.fill();

  const doorW = inner * 0.1;
  const doorH = inner * 0.16;
  ctx.fillStyle = BG;
  ctx.beginPath();
  ctx.arc(cx, pad + inner * 0.68 - doorH, doorW / 2, Math.PI, 0);
  ctx.lineTo(cx + doorW / 2, pad + inner * 0.68);
  ctx.lineTo(cx - doorW / 2, pad + inner * 0.68);
  ctx.closePath();
  ctx.fill();

  const buf = canvas.toBuffer('image/png');
  fs.writeFileSync('public/icons/icon-maskable-512.png', buf);
  console.log('Created icon-maskable-512.png');
}
