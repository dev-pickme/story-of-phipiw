import { LOGICAL_W, LOGICAL_H } from './config.js';

export function prepareCanvas(canvas) {
  const ratio = Math.max(1, window.devicePixelRatio || 1);
  const rect = canvas.getBoundingClientRect();
  const width = Math.max(1, Math.round(rect.width * ratio));
  const height = Math.max(1, Math.round(rect.height * ratio));
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  const context = canvas.getContext('2d');
  context.setTransform(width / LOGICAL_W, 0, 0, height / LOGICAL_H, 0, 0);
  context.imageSmoothingEnabled = false;
  return context;
}
