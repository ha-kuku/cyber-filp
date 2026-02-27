import { Container, Rectangle, Sprite, Texture } from 'pixi.js';
import { GAME_HEIGHT, GAMEPLAY } from '../core/constants.js';

class Obstacle {
  constructor(type, speed, textures) {
    this.type = type;
    this.speed = speed;
    this.container = new Container();

    const sprite =
      type === 'drone'
        ? new Sprite(textures.drone)
        : new Sprite(textures.spike);
    sprite.anchor.set(0.5);
    const scale = type === 'drone' ? 0.6 : 0.7;
    sprite.scale.set(scale);

    this.container.addChild(sprite);

    this.width = sprite.width;
    this.height = sprite.height;

    const isCeiling = Math.random() < 0.5;
    this.container.y = isCeiling ? this.height / 2 + 40 : GAME_HEIGHT - this.height / 2 - 40;
  }

  get view() {
    return this.container;
  }

  update(deltaSeconds) {
    this.container.x -= this.speed * deltaSeconds;
  }

  getBounds() {
    return {
      x: this.container.x - this.width / 2,
      y: this.container.y - this.height / 2,
      width: this.width,
      height: this.height,
    };
  }
}

export class ObstacleManager {
  constructor(appStage, obstacleSheetTexture) {
    this.container = new Container();
    appStage.addChild(this.container);

    this.scrollSpeed = 0;
    this.obstacles = [];

    this.spawnTimer = 0;
    this.spawnInterval = GAMEPLAY.obstacleSpawnIntervalBase;

    this.textures = this.createObstacleTextures(obstacleSheetTexture);
  }

  createObstacleTextures(sheetTexture) {
    const baseTexture = sheetTexture.baseTexture ?? sheetTexture;
    const totalWidth = baseTexture.width;
    const height = baseTexture.height;
    const halfWidth = totalWidth / 2;

    const spikeFrame = new Rectangle(0, 0, halfWidth, height);
    const droneFrame = new Rectangle(halfWidth, 0, halfWidth, height);

    return {
      spike: new Texture({ baseTexture, frame: spikeFrame }),
      drone: new Texture({ baseTexture, frame: droneFrame }),
    };
  }

  setScrollSpeed(speed) {
    this.scrollSpeed = speed;
  }

  update(deltaSeconds) {
    this.spawnTimer -= deltaSeconds;
    if (this.spawnTimer <= 0) {
      this.spawnObstacle();
      const difficultyFactor = Math.min(1, this.scrollSpeed / 800);
      const min = GAMEPLAY.obstacleSpawnIntervalMin;
      const base = GAMEPLAY.obstacleSpawnIntervalBase;
      this.spawnInterval = base - (base - min) * difficultyFactor;
      this.spawnTimer = this.spawnInterval;
    }

    this.obstacles.forEach((obstacle) => {
      obstacle.update(deltaSeconds);
    });

    const toRemove = [];
    this.obstacles.forEach((obstacle) => {
      if (obstacle.view.x + obstacle.width < -100) {
        toRemove.push(obstacle);
      }
    });

    toRemove.forEach((obstacle) => {
      this.container.removeChild(obstacle.view);
      this.obstacles.splice(this.obstacles.indexOf(obstacle), 1);
    });
  }

  spawnObstacle() {
    const type = Math.random() < 0.4 ? 'drone' : 'spike';
    const speed = this.scrollSpeed * (type === 'drone' ? 1.1 : 1);
    const obstacle = new Obstacle(type, speed, this.textures);
    obstacle.view.x = window.innerWidth + 120;

    this.obstacles.push(obstacle);
    this.container.addChild(obstacle.view);
  }

  getHitboxes() {
    return this.obstacles.map((obstacle) => obstacle.getBounds());
  }
}

