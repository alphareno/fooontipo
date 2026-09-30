/* CSS Code Generator Module (Phase 1) */
import { $, state, formatMap } from '../app.js';

function generateCSS(font) {
  const size = $('#fontSize').value;
  const weight = $('#fontWeight').value;
  const lh = $('#lineHeight').value;
  const ls = $('#letterSpacing').value;

  return `@font-face {
  font-family: '${font.name}';
  src: url('./fonts/${font.name}.${font.format.toLowerCase()}') format('${formatMap(font.format.toLowerCase())}');
  font-weight: normal;
  font-style: normal;
  font-display: swap;
}

.my-text {
  font-family: '${font.name}', sans-serif;
  font-size: ${size}px;
  font-weight: ${weight};
  line-height: ${lh};
  letter-spacing: ${ls}px;
  color: ${state.textColor};
}`;
}

function showCSSModal(font) {
  // Remove existing modal
  const existing = $('#cssModal');
  if (existing) existing.remove();

  const css = generateCSS(font);
  const modal = document.createElement('div');
  modal.id = 'cssModal';
  modal.className = 'css-modal-overlay';
  modal.innerHTML = `
    <div class="css-modal">
      <div class="css-modal-header">
        <span class="css-modal-title">
          <span class="material-icons-outlined">code</span>
          CSS — ${font.name}
        </span>
        <button class="btn btn-icon css-modal-close" title="Close">
          <span class="material-icons-outlined">close</span>
        </button>
      </div>
      <pre class="css-modal-code"><code>${escapeForPre(css)}</code></pre>
      <div class="css-modal-footer">
        <button class="btn css-modal-copy">
          <span class="material-icons-outlined">content_copy</span>
          Copy
        </button>
      </div>
    </div>
  `;

  document.body.appendChild(modal);

  // Close
  modal.querySelector('.css-modal-close').addEventListener('click', () => modal.remove());
  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.remove();
  });

  // Copy
  modal.querySelector('.css-modal-copy').addEventListener('click', async (btn) => {
    try {
      await navigator.clipboard.writeText(css);
      const copyBtn = modal.querySelector('.css-modal-copy');
      copyBtn.innerHTML = '<span class="material-icons-outlined">check</span> Copied';
      setTimeout(() => {
        copyBtn.innerHTML = '<span class="material-icons-outlined">content_copy</span> Copy';
      }, 2000);
    } catch (err) {
      console.error('Copy failed', err);
    }
  });
}

function escapeForPre(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function initCodeGen() {
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.btn-copy-css');
    if (!btn) return;
    const fontId = btn.dataset.fontId;
    const font = state.fonts.find((f) => f.id === fontId);
    if (font) showCSSModal(font);
  });
}
