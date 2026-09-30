/* ========================================
   Fooontipo — State Manager & Entry Point
   ES Modules · FontFace API · Zero deps
   ======================================== */

import { initUploader } from './modules/uploader.js';
import { initControls } from './modules/controls.js';
import { initPreview, renderPreviews } from './modules/preview.js';
import { initPresets } from './modules/presets.js';
import { initCodeGen } from './modules/code-gen.js';
import { initExport } from './modules/export.js';
import { initResponsive } from './modules/responsive.js';

// ---- Shared State ----
export const state = {
  fonts: [],
  counter: 0,
  darkPreview: false,
  textColor: '#212121',
  bgColor: '#ffffff',
  viewport: 'desktop',
};

// ---- DOM Helpers ----
export const $ = (s) => document.querySelector(s);
export const $$ = (s) => document.querySelectorAll(s);

// ---- Helpers ----
export function getExtension(filename) {
  return filename.split('.').pop().toLowerCase();
}

export function formatMap(ext) {
  const map = { ttf: 'truetype', otf: 'opentype', woff: 'woff', woff2: 'woff2' };
  return map[ext] || ext;
}

export function sanitizeFontName(filename) {
  return filename.replace(/\.[^/.]+$/, '').replace(/[^a-zA-Z0-9\s\-_]/g, '');
}

export function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

// ---- Section Visibility ----
export function showSections() {
  const hasFont = state.fonts.length > 0;
  $('#loadedFonts').hidden = !hasFont;
  $('#controls').hidden = !hasFont;
  $('#presets').hidden = !hasFont;
  $('#textInputSection').hidden = !hasFont;
  $('#previewArea').hidden = !hasFont;
}

// ---- Font Management ----
export async function loadFont(file) {
  const ext = getExtension(file.name);
  const allowed = ['ttf', 'otf', 'woff', 'woff2'];
  if (!allowed.includes(ext)) return;

  const fontName = sanitizeFontName(file.name);
  const familyId = `custom-${++state.counter}-${fontName}`;

  try {
    const buffer = await file.arrayBuffer();
    const face = new FontFace(familyId, buffer, {
      style: 'normal',
      weight: '1 999',
    });
    await face.load();
    document.fonts.add(face);

    state.fonts.push({
      id: familyId,
      name: fontName,
      format: ext.toUpperCase(),
      fontFamily: familyId,
      file: file,
    });

    renderFontTags();
    renderPreviews();
    showSections();
  } catch (err) {
    console.error(`Failed to load font: ${file.name}`, err);
  }
}

export function removeFont(id) {
  document.fonts.forEach((face) => {
    if (face.family === id) document.fonts.delete(face);
  });
  state.fonts = state.fonts.filter((f) => f.id !== id);
  renderFontTags();
  renderPreviews();
  showSections();
}

export function renderFontTags() {
  const fontCount = $('#fontCount');
  const fontTags = $('#fontTags');
  fontCount.textContent = state.fonts.length;
  fontTags.innerHTML = state.fonts
    .map(
      (f) => `
    <div class="font-tag" data-id="${f.id}">
      <span>${f.name}</span>
      <span class="font-tag-format">${f.format}</span>
      <span class="material-icons-outlined" data-remove="${f.id}" title="Remove">close</span>
    </div>
  `
    )
    .join('');
}

export function resetAll() {
  state.fonts.forEach((f) => {
    document.fonts.forEach((face) => {
      if (face.family === f.id) document.fonts.delete(face);
    });
  });

  state.fonts = [];
  state.counter = 0;
  state.darkPreview = false;
  state.textColor = '#212121';
  state.bgColor = '#ffffff';
  state.viewport = 'desktop';

  $('#previewCards').classList.remove('preview-dark');
  $('#toggleDark').querySelector('.material-icons-outlined').textContent = 'dark_mode';

  renderFontTags();
  renderPreviews();
  showSections();

  // Reset controls
  $('#fontSize').value = 32;
  $('#fontSizeValue').textContent = '32px';
  $('#fontWeight').value = '400';
  $('#lineHeight').value = 1.5;
  $('#lineHeightValue').textContent = '1.5';
  $('#letterSpacing').value = 0;
  $('#letterSpacingValue').textContent = '0px';
  $('#textInput').value = 'The quick brown fox jumps over the lazy dog';
  $('#textColor').value = '#212121';
  $('#bgColor').value = '#ffffff';

  // Reset preset buttons
  $$('.btn-preset').forEach((btn, i) => {
    btn.classList.toggle('active', i === 0);
  });

  // Reset viewport
  $$('.viewport-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.viewport === 'desktop');
  });
  $('#previewCards').style.maxWidth = '';
}

// ---- Init ----
$('#resetAll').addEventListener('click', resetAll);
$('#fontTags').addEventListener('click', (e) => {
  const removeId = e.target.dataset.remove;
  if (removeId) removeFont(removeId);
});

initUploader();
initControls();
initPreview();
initPresets();
initCodeGen();
initExport();
initResponsive();

// ---- PWA Service Worker ----
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
