import React, { useEffect, useState } from 'react';
import { ASSETS } from '../data/gameData';

interface TransparentCarProps {
  variant: 'blue' | 'orange';
  className?: string;
  alt?: string;
  flipX?: boolean;
}

// Cache processed transparent data URLs so flood-fill only runs once per car
const processedCache: Record<string, string> = {};

function removeOuterWhiteBg(src: string): Promise<string> {
  if (processedCache[src]) {
    return Promise.resolve(processedCache[src]);
  }
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const w = Math.min(480, img.naturalWidth || 480);
        const h = Math.round(((img.naturalHeight || 360) / (img.naturalWidth || 480)) * w);
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(src);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        const imgData = ctx.getImageData(0, 0, w, h);
        const data = imgData.data;

        const isNearWhite = (idx: number) => {
          const r = data[idx];
          const g = data[idx + 1];
          const b = data[idx + 2];
          return r >= 242 && g >= 242 && b >= 242;
        };

        const visited = new Uint8Array(w * h);
        const queue = new Int32Array(w * h);
        let head = 0;
        let tail = 0;

        const pushIfWhite = (x: number, y: number) => {
          if (x < 0 || x >= w || y < 0 || y >= h) return;
          const pos = y * w + x;
          if (visited[pos]) return;
          if (isNearWhite(pos * 4)) {
            visited[pos] = 1;
            queue[tail++] = pos;
          }
        };

        // Seed border edges
        for (let x = 0; x < w; x += 1) {
          pushIfWhite(x, 0);
          pushIfWhite(x, h - 1);
        }
        for (let y = 0; y < h; y += 1) {
          pushIfWhite(0, y);
          pushIfWhite(w - 1, y);
        }

        // BFS flood-fill outer background
        while (head < tail) {
          const pos = queue[head++];
          const px = pos % w;
          const py = Math.floor(pos / w);
          data[pos * 4 + 3] = 0;

          if (px > 0) pushIfWhite(px - 1, py);
          if (px < w - 1) pushIfWhite(px + 1, py);
          if (py > 0) pushIfWhite(px, py - 1);
          if (py < h - 1) pushIfWhite(px, py + 1);
        }

        // Trim transparent vertical padding so wheels sit directly on road surface
        let minX = w;
        let minY = h;
        let maxX = 0;
        let maxY = 0;
        for (let y = 0; y < h; y += 1) {
          for (let x = 0; x < w; x += 1) {
            if (data[(y * w + x) * 4 + 3] > 20) {
              if (x < minX) minX = x;
              if (y < minY) minY = y;
              if (x > maxX) maxX = x;
              if (y > maxY) maxY = y;
            }
          }
        }

        // Soft edge feathering for pixels adjacent to removed white
        for (let y = 1; y < h - 1; y += 1) {
          for (let x = 1; x < w - 1; x += 1) {
            const pos = y * w + x;
            if (!visited[pos]) {
              const alphaIdx = pos * 4 + 3;
              const r = data[pos * 4];
              const g = data[pos * 4 + 1];
              const b = data[pos * 4 + 2];
              const brightness = (r + g + b) / 3;
              if (brightness > 225) {
                const touchesBg =
                  visited[pos - 1] ||
                  visited[pos + 1] ||
                  visited[pos - w] ||
                  visited[pos + w];
                if (touchesBg) {
                  data[alphaIdx] = Math.round(((255 - brightness) / 35) * 255);
                }
              }
            }
          }
        }

        ctx.putImageData(imgData, 0, 0);

        if (maxX > minX && maxY > minY) {
          const pad = 4;
          const sx = Math.max(0, minX - pad);
          const sy = Math.max(0, minY - pad);
          const sw = Math.min(w - sx, maxX - minX + pad * 2);
          const sh = Math.min(h - sy, maxY - minY + pad * 2);
          const outCanvas = document.createElement('canvas');
          outCanvas.width = sw;
          outCanvas.height = sh;
          const outCtx = outCanvas.getContext('2d');
          if (outCtx) {
            outCtx.drawImage(canvas, sx, sy, sw, sh, 0, 0, sw, sh);
            const url = outCanvas.toDataURL('image/png');
            processedCache[src] = url;
            resolve(url);
            return;
          }
        }

        const fallbackUrl = canvas.toDataURL('image/png');
        processedCache[src] = fallbackUrl;
        resolve(fallbackUrl);
      } catch {
        resolve(src);
      }
    };
    img.onerror = () => reject(new Error('Failed to load car image'));
    img.src = src;
  });
}

function FallbackCarSvg({ variant }: { variant: 'blue' | 'orange' }) {
  const body = variant === 'blue' ? '#0EA5E9' : '#F97316';
  const dark = variant === 'blue' ? '#0284C7' : '#C2410C';
  const stripe = variant === 'blue' ? '#FACC15' : '#FFFFFF';
  return (
    <svg viewBox="0 0 180 95" className="w-full h-full" aria-hidden="true">
      <path d="M18 58 L24 38 L52 38 L70 18 L120 18 L142 38 L166 44 L170 64 L14 64 Z" fill={body} stroke={dark} strokeWidth="3" />
      <path d="M68 23 L116 23 L134 39 L56 39 Z" fill="#BAE6FD" stroke={dark} strokeWidth="2" />
      <rect x="24" y="45" width="136" height="8" rx="4" fill={stripe} />
      <path d="M14 40 L28 30 L24 44 Z" fill={dark} />
      <circle cx="48" cy="68" r="18" fill="#1E293B" />
      <circle cx="48" cy="68" r="9" fill="#CBD5E1" />
      <circle cx="134" cy="68" r="18" fill="#1E293B" />
      <circle cx="134" cy="68" r="9" fill="#CBD5E1" />
    </svg>
  );
}

export const TransparentCar: React.FC<TransparentCarProps> = ({
  variant,
  className = 'w-24 h-auto',
  alt,
  flipX = false,
}) => {
  const src = variant === 'blue' ? ASSETS.carBlue : ASSETS.carOrange;
  const [imgSrc, setImgSrc] = useState<string>(processedCache[src] || src);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    removeOuterWhiteBg(src)
      .then((cleanUrl) => {
        if (active) setImgSrc(cleanUrl);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [src]);

  if (failed) {
    return (
      <div className={className} style={flipX ? { transform: 'scaleX(-1)' } : undefined}>
        <FallbackCarSvg variant={variant} />
      </div>
    );
  }

  return (
    <img
      src={imgSrc}
      alt={alt || (variant === 'blue' ? 'Xe đua màu xanh dương' : 'Xe đua màu cam')}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`select-none pointer-events-none object-contain drop-shadow-[0_6px_8px_rgba(15,23,42,0.28)] ${className}`}
      style={flipX ? { transform: 'scaleX(-1)' } : undefined}
      draggable={false}
    />
  );
};
