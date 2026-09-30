/* Controls Module — includes Color Picker (Phase 1) */
import { $, state } from '../app.js';
import { renderPreviews } from './preview.js';

export function initControls() {
  const fontSize = $('#fontSize');
  const fontSizeValue = $('#fontSizeValue');
  const fontWeight = $('#fontWeight');
  const lineHeight = $('#lineHeight');
  const lineHeightValue = $('#lineHeightValue');
  const letterSpacing = $('#letterSpacing');
  const letterSpacingValue = $('#letterSpacingValue');
  const textColor = $('#textColor');
  const bgColor = $('#bgColor');

  fontSize.addEventListener('input', () => {
    fontSizeValue.textContent = fontSize.value + 'px';
    renderPreviews();
  });

  fontWeight.addEventListener('change', () => renderPreviews());

  lineHeight.addEventListener('input', () => {
    lineHeightValue.textContent = lineHeight.value;
    renderPreviews();
  });

  letterSpacing.addEventListener('input', () => {
    letterSpacingValue.textContent = letterSpacing.value + 'px';
    renderPreviews();
  });

  // Color Picker
  textColor.addEventListener('input', () => {
    state.textColor = textColor.value;
    renderPreviews();
  });

  bgColor.addEventListener('input', () => {
    state.bgColor = bgColor.value;
    renderPreviews();
  });
}
