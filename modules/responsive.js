/* Responsive Preview Module (Phase 1) */
import { $, $$, state } from '../app.js';

const VIEWPORTS = {
  desktop: '',
  tablet: '768px',
  mobile: '375px',
};

export function initResponsive() {
  $$('.viewport-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      $$('.viewport-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      const vp = btn.dataset.viewport;
      state.viewport = vp;
      const previewCards = $('#previewCards');

      if (vp === 'desktop') {
        previewCards.style.maxWidth = '';
        previewCards.classList.remove('viewport-constrained');
      } else {
        previewCards.style.maxWidth = VIEWPORTS[vp];
        previewCards.classList.add('viewport-constrained');
      }
    });
  });
}
