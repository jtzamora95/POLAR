/** Enlaces, WhatsApp, Web Share e imagen compartible (canvas 1080×1920 para stories). */
export function appUrl(route: string): string {
  const base = `${window.location.origin}${window.location.pathname}`;
  return `${base}#${route}`;
}
export const whatsappUrl = (text: string) => `https://wa.me/?text=${encodeURIComponent(text)}`;

export async function copyText(text: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(text); return true; } catch {
    try {
      const ta = document.createElement('textarea');
      ta.value = text; document.body.appendChild(ta); ta.select();
      const ok = document.execCommand('copy'); ta.remove(); return ok;
    } catch { return false; }
  }
}

/** Devuelve 'shared' | 'copied' | 'failed'. */
export async function shareText(text: string, url?: string): Promise<'shared' | 'copied' | 'failed'> {
  if (navigator.share) {
    try { await navigator.share({ text, url }); return 'shared'; } catch { /* cancelado → copiar */ }
  }
  return (await copyText(url ? `${text}\n${url}` : text)) ? 'copied' : 'failed';
}

export interface ShareImageOptions {
  kicker: string;
  big: string;
  stats: { label: string; value: string }[];
  footer: string;
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = w; } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

export function renderShareImage(o: ShareImageOptions): Promise<Blob> {
  const c = document.createElement('canvas');
  c.width = 1080; c.height = 1920;
  const g = c.getContext('2d')!;
  g.fillStyle = '#07070C'; g.fillRect(0, 0, 1080, 1920);
  const g1 = g.createRadialGradient(0, 0, 0, 0, 0, 1100);
  g1.addColorStop(0, 'rgba(255,61,110,.45)'); g1.addColorStop(1, 'rgba(255,61,110,0)');
  g.fillStyle = g1; g.fillRect(0, 0, 1080, 1920);
  const g2 = g.createRadialGradient(1080, 1920, 0, 1080, 1920, 1200);
  g2.addColorStop(0, 'rgba(45,212,255,.45)'); g2.addColorStop(1, 'rgba(45,212,255,0)');
  g.fillStyle = g2; g.fillRect(0, 0, 1080, 1920);

  const font = '"Arial Black","Segoe UI Black",Impact,sans-serif';
  g.textBaseline = 'alphabetic';
  g.font = `900 120px ${font}`;
  g.fillStyle = '#FF3D6E'; g.fillText('POL', 90, 200);
  const polW = g.measureText('POL').width;
  g.beginPath(); g.arc(90 + polW + 62, 150, 54, Math.PI / 2, Math.PI * 1.5); g.closePath(); g.fillStyle = '#FF3D6E'; g.fill();
  g.beginPath(); g.arc(90 + polW + 62, 150, 54, -Math.PI / 2, Math.PI / 2); g.closePath(); g.fillStyle = '#2DD4FF'; g.fill();
  g.font = `900 120px ${font}`; g.fillStyle = '#2DD4FF'; g.fillText('AR', 90 + polW + 140, 200);

  g.fillStyle = '#9A9AB0'; g.font = `700 44px ${font}`;
  g.fillText(o.kicker.toUpperCase(), 90, 420);

  g.fillStyle = '#FFFFFF'; g.font = `900 104px ${font}`;
  const lines = wrap(g, o.big, 900);
  lines.slice(0, 6).forEach((l, i) => g.fillText(l, 90, 560 + i * 124));

  let y = 560 + Math.min(lines.length, 6) * 124 + 100;
  o.stats.forEach((s, i) => {
    g.fillStyle = 'rgba(255,255,255,.07)';
    g.beginPath(); (g as CanvasRenderingContext2D & { roundRect: (...a: number[]) => void }).roundRect(90, y, 900, 150, 36); g.fill();
    g.fillStyle = i % 2 ? '#2DD4FF' : '#FF3D6E'; g.font = `900 78px ${font}`;
    g.fillText(s.value, 130, y + 100);
    g.fillStyle = '#C9C9D8'; g.font = `700 38px ${font}`;
    g.textAlign = 'right'; g.fillText(s.label, 950, y + 92); g.textAlign = 'left';
    y += 176;
  });

  g.fillStyle = '#FFFFFF'; g.font = `900 52px ${font}`;
  wrap(g, o.footer, 900).forEach((l, i) => g.fillText(l, 90, 1760 + i * 64));

  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('canvas'))), 'image/png'));
}

export async function shareOrDownloadImage(blob: Blob, filename: string, text: string): Promise<'shared' | 'downloaded'> {
  const file = new File([blob], filename, { type: 'image/png' });
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
  if (nav.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], text }); return 'shared'; } catch { /* cancelado → descargar */ }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  return 'downloaded';
}
