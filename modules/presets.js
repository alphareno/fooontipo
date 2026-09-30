/* Presets Module */
import { $, $$ } from '../app.js';
import { renderPreviews } from './preview.js';

export function initPresets() {
  $$('.btn-preset').forEach((btn) => {
    btn.addEventListener('click', () => {
      $$('.btn-preset').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      $('#textInput').value = btn.dataset.text.replace(/&#10;/g, '\n');
      renderPreviews();
    });
  });
}
