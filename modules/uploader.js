/* Uploader Module */
import { $, loadFont } from '../app.js';

export function initUploader() {
  const uploadZone = $('#uploadZone');
  const fontInput = $('#fontInput');
  const browseBtn = $('#browseBtn');

  uploadZone.addEventListener('click', () => fontInput.click());
  browseBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    fontInput.click();
  });

  fontInput.addEventListener('change', (e) => {
    const files = Array.from(e.target.files);
    files.forEach(loadFont);
    e.target.value = '';
  });

  uploadZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadZone.classList.add('dragover');
  });

  uploadZone.addEventListener('dragleave', () => {
    uploadZone.classList.remove('dragover');
  });

  uploadZone.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadZone.classList.remove('dragover');
    const files = Array.from(e.dataTransfer.files);
    files.forEach(loadFont);
  });
}
