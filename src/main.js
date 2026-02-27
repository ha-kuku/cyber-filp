import { Assets } from 'pixi.js';
import { createApplication } from './core/Application.js';
import { ASSET_URLS } from './core/assets.js';
import { InputManager } from './systems/InputManager.js';
import { GameScene } from './scenes/GameScene.js';

async function loadTextures() {
  const playerSheet = await Assets.load(ASSET_URLS.playerSheet);
  const farBackground = await Assets.load(ASSET_URLS.farBackground);
  const nearBackground = await Assets.load(ASSET_URLS.nearBackground);
  const obstacles = await Assets.load(ASSET_URLS.obstacles);
  const dataSign = await Assets.load(ASSET_URLS.dataSign);

  return {
    playerSheet,
    farBackground,
    nearBackground,
    obstacles,
    dataSign,
  };
}

async function bootstrap() {
  const app = await createApplication();

  const textures = await loadTextures();

  const gameScene = new GameScene(app, textures);
  const input = new InputManager();
  input.onFlip = () => gameScene.handleFlip();
  input.attach(app.canvas);

  gameScene.resize();
  window.addEventListener('resize', () => gameScene.resize());

  app.ticker.add((ticker) => {
    const deltaSeconds = ticker.deltaMS / 1000;
    gameScene.update(deltaSeconds);
  });
}

bootstrap().catch((error) => {
  // eslint-disable-next-line no-console
  console.error(error);
});

