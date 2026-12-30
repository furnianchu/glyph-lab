import type { LabSnapshot } from '../types';

export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // 继续走降级方案
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}

function triggerDownload(href: string, filename: string): void {
  const a = document.createElement('a');
  a.href = href;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export function downloadText(text: string, filename = 'glyph-lab.txt'): void {
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  triggerDownload(url, filename);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** 把成品渲染成 PNG，组合符在 canvas 上同样会叠加 */
export async function exportPng(text: string, filename = 'glyph-lab.png'): Promise<boolean> {
  try {
    const fontSize = 30;
    const lineHeight = Math.round(fontSize * 2.6);
    const padding = 36;
    const maxWidth = 960 - padding * 2;
    const font = `${fontSize}px system-ui, -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif`;

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;
    ctx.font = font;

    const lines: string[] = [];
    for (const rawLine of text.split('\n')) {
      let line = '';
      for (const ch of Array.from(rawLine)) {
        if (ctx.measureText(line + ch).width > maxWidth && line) {
          lines.push(line);
          line = ch;
        } else {
          line += ch;
        }
      }
      lines.push(line);
    }
    const safeLines = lines.slice(0, 60);
    canvas.width = 960;
    canvas.height = Math.max(160, padding * 2 + safeLines.length * lineHeight);

    const bg = ctx.createLinearGradient(0, 0, 0, canvas.height);
    bg.addColorStop(0, '#171320');
    bg.addColorStop(1, '#08060d');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.font = font;
    ctx.fillStyle = '#f4efff';
    ctx.textBaseline = 'middle';
    safeLines.forEach((line, i) => {
      ctx.fillText(line, padding, padding + lineHeight * (i + 0.5));
    });
    triggerDownload(canvas.toDataURL('image/png'), filename);
    return true;
  } catch {
    return false;
  }
}

// ---------- 分享链接 ----------

function toBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let bin = '';
  bytes.forEach((b) => {
    bin += String.fromCharCode(b);
  });
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(input: string): string {
  const b64 = input.replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(b64);
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

/** 只编码影响结果的字段，链接尽量短一点 */
export function buildShareUrl(snap: LabSnapshot): string {
  const payload = {
    text: snap.text,
    seed: snap.seed,
    steps: snap.steps,
    symbols: snap.symbols,
    symbolGroups: snap.symbolGroups,
    stripMarks: snap.stripMarks,
  };
  const url = new URL(window.location.href);
  url.hash = 'lab=' + toBase64Url(JSON.stringify(payload));
  return url.toString();
}

export function readSharePayload(): Partial<LabSnapshot> | null {
  try {
    const m = window.location.hash.match(/lab=([A-Za-z0-9\-_]+)/);
    if (!m) return null;
    const data = JSON.parse(fromBase64Url(m[1])) as Partial<LabSnapshot>;
    if (typeof data !== 'object' || data === null) return null;
    return data;
  } catch {
    return null;
  }
}
