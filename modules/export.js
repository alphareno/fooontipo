/* Export as PNG Module (Phase 1) */
import { $, state } from '../app.js';

function exportFontAsPng(font) {
  const text = $('#textInput').value || 'The quick brown fox jumps over the lazy dog';
  const fontSize = parseInt($('#fontSize').value);
  const fontWeight = $('#fontWeight').value;
  const lineHeightRatio = parseFloat($('#lineHeight').value);
  const letterSpacing = parseFloat($('#letterSpacing').value);

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  const padding = 48;

  // Set font for measurement
  ctx.font = `${fontWeight} ${fontSize}px "${font.fontFamily}"`;

  // Handle multi-line text
  const lines = text.split('\n');
  const lineHeight = fontSize * lineHeightRatio;

  // Measure max line width
  let maxWidth = 0;
  for (const line of lines) {
    const w = ctx.measureText(line).width;
    if (w > maxWidth) maxWidth = w;
  }

  canvas.width = Math.ceil(maxWidth) + padding * 2;
  canvas.height = Math.ceil(lineHeight * lines.length) + padding * 2;

  // Draw background
  ctx.fillStyle = state.bgColor;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Draw text (must re-set font after canvas resize)
  ctx.fillStyle = state.textColor;
  ctx.font = `${fontWeight} ${fontSize}px "${font.fontFamily}"`;
  ctx.textBaseline = 'top';

  if (letterSpacing !== 0) {
    // Manual letter spacing via char-by-char rendering
    lines.forEach((line, i) => {
      let x = padding;
      const y = padding + i * lineHeight;
      for (const char of line) {
        ctx.fillText(char, x, y);
        x += ctx.measureText(char).width + letterSpacing;
      }
    });
  } else {
    lines.forEach((line, i) => {
      ctx.fillText(line, padding, padding + i * lineHeight);
    });
  }

  // Trigger download
  const link = document.createElement('a');
  link.download = `fooontipo-${font.name}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

export function initExport() {
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.btn-export-png');
    if (!btn) return;
    const fontId = btn.dataset.fontId;
    const font = state.fonts.find((f) => f.id === fontId);
    if (font) exportFontAsPng(font);
  });
}
