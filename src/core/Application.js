import { Application } from 'pixi.js';
import { COLORS } from './constants.js';

export async function createApplication() {
  const app = new Application();

  await app.init({
    resizeTo: window,
    background: COLORS.background,
    antialias: true,
    resolution: window.devicePixelRatio || 1,
    autoDensity: true,
  });

  const root = document.getElementById('app');
  root.innerHTML = '';
  root.appendChild(app.canvas);

  return app;
}

