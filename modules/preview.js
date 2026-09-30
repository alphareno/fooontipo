/* Preview Module */
import { $, state, escapeHtml } from '../app.js';

export function renderPreviews() {
  const textInput = $('#textInput');
  const previewCards = $('#previewCards');
  const text = textInput.value || 'The quick brown fox jumps over the lazy dog';
  const size = $('#fontSize').value + 'px';
  const weight = $('#fontWeight').value;
  const lh = $('#lineHeight').value;
  const ls = $('#letterSpacing').value + 'px';

  previewCards.innerHTML = state.fonts
    .map(
      (f) => `
    <div class="preview-card" data-font-id="${f.id}">
      <div class="preview-card-header">
        <span class="preview-card-name">${f.name}</span>
        <div class="preview-card-actions">
          <button class="btn btn-icon btn-copy-css" data-font-id="${f.id}" title="Copy CSS">
            <span class="material-icons-outlined">code</span>
          </button>
          <button class="btn btn-icon btn-export-png" data-font-id="${f.id}" title="Export PNG">
            <span class="material-icons-outlined">download</span>
          </button>
        </div>
      </div>
      <div class="preview-card-meta-bar">
        <span>${f.format}</span>
        <span>${size}</span>
        <span>${weight}w</span>
        <span>lh ${lh}</span>
        <span>ls ${ls}</span>
      </div>
      <div class="preview-card-body" style="
        font-family: '${f.fontFamily}', sans-serif;
        font-size: ${size};
        font-weight: ${weight};
        line-height: ${lh};
        letter-spacing: ${ls};
        color: ${state.textColor};
        background: ${state.bgColor};
      ">${escapeHtml(text)}</div>
    </div>
  `
    )
    .join('');

  if (state.darkPreview) {
    previewCards.classList.add('preview-dark');
  }
}

export function initPreview() {
  const textInput = $('#textInput');
  const toggleDark = $('#toggleDark');

  textInput.addEventListener('input', () => renderPreviews());

  toggleDark.addEventListener('click', () => {
    state.darkPreview = !state.darkPreview;

    if (state.darkPreview) {
      state.textColor = '#ffffff';
      state.bgColor = '#212121';
    } else {
      state.textColor = '#212121';
      state.bgColor = '#ffffff';
    }

    $('#textColor').value = state.textColor;
    $('#bgColor').value = state.bgColor;

    const icon = toggleDark.querySelector('.material-icons-outlined');
    icon.textContent = state.darkPreview ? 'light_mode' : 'dark_mode';
    renderPreviews();
  });
}
