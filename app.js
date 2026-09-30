/* ========================================
   Font Tester — App Logic
   FontFace API · FileReader · Zero deps
   ======================================== */

(function () {
  'use strict';

  // ---- State ----
  const state = {
    fonts: [],       // { id, name, format, fontFamily, file }
    counter: 0,
    darkPreview: false,
  };

  // ---- DOM refs ----
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => document.querySelectorAll(s);

  const dom = {
    uploadZone: $('#uploadZone'),
    fontInput: $('#fontInput'),
    browseBtn: $('#browseBtn'),
    loadedFonts: $('#loadedFonts'),
    fontTags: $('#fontTags'),
    fontCount: $('#fontCount'),
    controls: $('#controls'),
    fontSize: $('#fontSize'),
    fontSizeValue: $('#fontSizeValue'),
    fontWeight: $('#fontWeight'),
    lineHeight: $('#lineHeight'),
    lineHeightValue: $('#lineHeightValue'),
    letterSpacing: $('#letterSpacing'),
    letterSpacingValue: $('#letterSpacingValue'),
    presets: $('#presets'),
    textInputSection: $('#textInputSection'),
    textInput: $('#textInput'),
    previewArea: $('#previewArea'),
    previewCards: $('#previewCards'),
    toggleDark: $('#toggleDark'),
    resetAll: $('#resetAll'),
  };

  // ---- Helpers ----
  function getExtension(filename) {
    return filename.split('.').pop().toLowerCase();
  }

  function formatMap(ext) {
    const map = {
      ttf: 'truetype',
      otf: 'opentype',
      woff: 'woff',
      woff2: 'woff2',
    };
    return map[ext] || ext;
  }

  function sanitizeFontName(filename) {
    return filename.replace(/\.[^/.]+$/, '').replace(/[^a-zA-Z0-9\s\-_]/g, '');
  }

  function showSections() {
    const hasFont = state.fonts.length > 0;
    dom.loadedFonts.hidden = !hasFont;
    dom.controls.hidden = !hasFont;
    dom.presets.hidden = !hasFont;
    dom.textInputSection.hidden = !hasFont;
    dom.previewArea.hidden = !hasFont;
  }

  // ---- Font Loading ----
  async function loadFont(file) {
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

  function removeFont(id) {
    // Remove from document.fonts
    document.fonts.forEach((face) => {
      if (face.family === id) {
        document.fonts.delete(face);
      }
    });

    state.fonts = state.fonts.filter((f) => f.id !== id);
    renderFontTags();
    renderPreviews();
    showSections();
  }

  function resetAllFonts() {
    state.fonts.forEach((f) => {
      document.fonts.forEach((face) => {
        if (face.family === f.id) {
          document.fonts.delete(face);
        }
      });
    });

    state.fonts = [];
    state.counter = 0;
    state.darkPreview = false;
    dom.previewCards.classList.remove('preview-dark');
    dom.toggleDark.querySelector('.material-icons-outlined').textContent = 'dark_mode';

    renderFontTags();
    renderPreviews();
    showSections();

    // Reset controls
    dom.fontSize.value = 32;
    dom.fontSizeValue.textContent = '32px';
    dom.fontWeight.value = '400';
    dom.lineHeight.value = 1.5;
    dom.lineHeightValue.textContent = '1.5';
    dom.letterSpacing.value = 0;
    dom.letterSpacingValue.textContent = '0px';
    dom.textInput.value = 'The quick brown fox jumps over the lazy dog';

    // Reset preset buttons
    $$('.btn-preset').forEach((btn, i) => {
      btn.classList.toggle('active', i === 0);
    });
  }

  // ---- Render ----
  function renderFontTags() {
    dom.fontCount.textContent = state.fonts.length;
    dom.fontTags.innerHTML = state.fonts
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

  function renderPreviews() {
    const text = dom.textInput.value || 'The quick brown fox jumps over the lazy dog';
    const size = dom.fontSize.value + 'px';
    const weight = dom.fontWeight.value;
    const lh = dom.lineHeight.value;
    const ls = dom.letterSpacing.value + 'px';

    dom.previewCards.innerHTML = state.fonts
      .map(
        (f) => `
      <div class="preview-card">
        <div class="preview-card-header">
          <span class="preview-card-name">${f.name}</span>
          <span class="preview-card-meta">${f.format} · ${size} · ${weight}w</span>
        </div>
        <div class="preview-card-body" style="
          font-family: '${f.fontFamily}', sans-serif;
          font-size: ${size};
          font-weight: ${weight};
          line-height: ${lh};
          letter-spacing: ${ls};
        ">${escapeHtml(text)}</div>
      </div>
    `
      )
      .join('');

    if (state.darkPreview) {
      dom.previewCards.classList.add('preview-dark');
    }
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  // ---- Events ----

  // Upload zone click
  dom.uploadZone.addEventListener('click', () => dom.fontInput.click());
  dom.browseBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    dom.fontInput.click();
  });

  // File input
  dom.fontInput.addEventListener('change', (e) => {
    const files = Array.from(e.target.files);
    files.forEach(loadFont);
    e.target.value = '';
  });

  // Drag and drop
  dom.uploadZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dom.uploadZone.classList.add('dragover');
  });

  dom.uploadZone.addEventListener('dragleave', () => {
    dom.uploadZone.classList.remove('dragover');
  });

  dom.uploadZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dom.uploadZone.classList.remove('dragover');
    const files = Array.from(e.dataTransfer.files);
    files.forEach(loadFont);
  });

  // Remove font tag
  dom.fontTags.addEventListener('click', (e) => {
    const removeId = e.target.dataset.remove;
    if (removeId) removeFont(removeId);
  });

  // Controls
  dom.fontSize.addEventListener('input', () => {
    dom.fontSizeValue.textContent = dom.fontSize.value + 'px';
    renderPreviews();
  });

  dom.fontWeight.addEventListener('change', () => renderPreviews());

  dom.lineHeight.addEventListener('input', () => {
    dom.lineHeightValue.textContent = dom.lineHeight.value;
    renderPreviews();
  });

  dom.letterSpacing.addEventListener('input', () => {
    dom.letterSpacingValue.textContent = dom.letterSpacing.value + 'px';
    renderPreviews();
  });

  // Text input
  dom.textInput.addEventListener('input', () => renderPreviews());

  // Presets
  $$('.btn-preset').forEach((btn) => {
    btn.addEventListener('click', () => {
      $$('.btn-preset').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      dom.textInput.value = btn.dataset.text.replace(/&#10;/g, '\n');
      renderPreviews();
    });
  });

  // Dark mode toggle
  dom.toggleDark.addEventListener('click', () => {
    state.darkPreview = !state.darkPreview;
    dom.previewCards.classList.toggle('preview-dark', state.darkPreview);
    dom.toggleDark.querySelector('.material-icons-outlined').textContent =
      state.darkPreview ? 'light_mode' : 'dark_mode';
  });

  // Reset
  dom.resetAll.addEventListener('click', resetAllFonts);
})();
