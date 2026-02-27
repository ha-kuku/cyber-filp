import { Container, Sprite, Text } from 'pixi.js';
import { GlitchFilter, MotionBlurFilter } from 'pixi-filters';
import { gsap } from 'gsap';
import { CollisionSystem } from '../systems/CollisionSystem.js';
import { ObstacleManager } from '../systems/ObstacleManager.js';
import { ParallaxBackground } from '../systems/ParallaxBackground.js';
import { Player } from '../entities/Player.js';
import { SCROLL } from '../core/constants.js';

export class GameScene {
  constructor(app, textures) {
    this.app = app;
    this.textures = textures;
    this.container = new Container();
    this.container.sortableChildren = true;
    this.app.stage.addChild(this.container);

    this.scrollSpeed = SCROLL.baseSpeed;
    this.elapsedTime = 0;
    this.score = 0;
    this.isGameOver = false;
    this.hasStarted = false;
    this.lastPointScore = 0;

    this.background = new ParallaxBackground(this.app, {
      farBackground: this.textures.farBackground,
      nearBackground: this.textures.nearBackground,
    });
    this.world = new Container();
    this.world.sortableChildren = true;
    this.player = new Player(this.textures.playerSheet);
    this.obstacleManager = new ObstacleManager(
      this.world,
      this.textures.obstacles,
    );
    this.collisionSystem = new CollisionSystem();

    this.pointLayer = new Container();

    this.hud = this.createHud();

    this.motionBlurFilter = new MotionBlurFilter([0, 0], 8, 0.5, 0);
    this.glitchFilter = new GlitchFilter({
      slices: 3,
      offset: 10,
    });

    this.background.container.zIndex = 0;
    this.world.zIndex = 10;
    this.pointLayer.zIndex = 20;
    this.hud.container.zIndex = 30;

    this.world.addChild(this.player.view);

    this.container.addChild(this.background.container);
    this.container.addChild(this.world);
    this.container.addChild(this.pointLayer);
    this.container.addChild(this.hud.container);

    this.background.container.filters = [this.motionBlurFilter];
    this.container.filters = [this.glitchFilter];
  }

  createHud() {
    const container = new Container();

    const scoreText = new Text({
      text: 'SCORE 0',
      style: {
        fill: 0x8cf4ff,
        fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
        fontSize: 18,
      },
    });
    scoreText.x = 20;
    scoreText.y = 16;

    const gameOverText = new Text({
      text: 'GAME OVER\nTap or SPACE to restart',
      style: {
        fill: 0xff4b8b,
        fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
        fontSize: 24,
        align: 'center',
      },
    });
    gameOverText.anchor.set(0.5);
    gameOverText.visible = false;

    const startText = new Text({
      text: 'TAP or SPACE\nTO START',
      style: {
        fill: 0x9cf8ff,
        fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
        fontSize: 26,
        align: 'center',
      },
    });
    startText.anchor.set(0.5);
    startText.visible = true;

    container.addChild(scoreText, gameOverText, startText);

    this.hudRefs = {
      scoreText,
      gameOverText,
      startText,
    };

    return { container };
  }

  resize() {
    const { renderer } = this.app;
    const { width, height } = renderer;

    if (this.hudRefs?.gameOverText) {
      this.hudRefs.gameOverText.x = width / 2;
      this.hudRefs.gameOverText.y = height / 2;
    }

    if (this.hudRefs?.startText) {
      this.hudRefs.startText.x = width / 2;
      this.hudRefs.startText.y = height / 2;
    }

    if (this.background) {
      this.background.resize();
    }
  }

  handleFlip() {
    if (!this.hasStarted) {
      this.startGame();
      return;
    }

    if (this.isGameOver) {
      this.reset();
      return;
    }
    this.player.flipGravity();
  }

  reset() {
    this.isGameOver = false;
    this.hasStarted = false;
    this.score = 0;
    this.elapsedTime = 0;
    this.scrollSpeed = SCROLL.baseSpeed;
    this.lastPointScore = 0;

    this.player = new Player(this.textures.playerSheet);
    this.obstacleManager = new ObstacleManager(
      this.world,
      this.textures.obstacles,
    );

    this.world.removeChildren();
    this.world.addChild(this.player.view);

    this.container.removeChildren();
    this.container.addChild(this.background.container);
    this.container.addChild(this.world);
    this.container.addChild(this.pointLayer);
    this.container.addChild(this.hud.container);

    if (this.hudRefs?.gameOverText) {
      this.hudRefs.gameOverText.visible = false;
    }
    if (this.hudRefs?.startText) {
      this.hudRefs.startText.visible = true;
    }
  }

  update(deltaSeconds) {
    if (!this.hasStarted || this.isGameOver) {
      return;
    }

    this.elapsedTime += deltaSeconds;
    this.scrollSpeed =
      SCROLL.baseSpeed + SCROLL.speedIncreasePerSecond * this.elapsedTime;

    const speedFactor = Math.min(1.5, this.scrollSpeed / (SCROLL.baseSpeed * 3));
    this.motionBlurFilter.velocity = [-speedFactor * 20, 0];
    this.glitchFilter.offset = 5 + speedFactor * 12;

    this.score += deltaSeconds * 10;
    const intScore = Math.floor(this.score);
    if (this.hudRefs?.scoreText) {
      this.hudRefs.scoreText.text = `SCORE ${intScore}`;
    }

    if (intScore > this.lastPointScore) {
      this.spawnPointEffect();
      this.lastPointScore = intScore;
    }

    this.background.setScrollSpeed(this.scrollSpeed);
    this.background.update(deltaSeconds);

    this.player.update(deltaSeconds);

    this.obstacleManager.setScrollSpeed(this.scrollSpeed);
    this.obstacleManager.update(deltaSeconds);

    const hit = this.collisionSystem.checkPlayerVsObstacles(
      this.player,
      this.obstacleManager.getHitboxes(),
    );

    if (hit) {
      this.triggerGameOver();
    }
  }

  triggerGameOver() {
    this.isGameOver = true;
    if (this.hudRefs?.gameOverText) {
      this.hudRefs.gameOverText.visible = true;
    }
  }

  startGame() {
    this.hasStarted = true;
    this.elapsedTime = 0;
    this.score = 0;
    this.lastPointScore = 0;

    if (this.hudRefs?.startText) {
      this.hudRefs.startText.visible = false;
    }
  }

  spawnPointEffect() {
    if (!this.textures?.dataSign) return;

    const icon = new Sprite(this.textures.dataSign);
    icon.anchor.set(0.5);
    icon.scale.set(0.18);

    icon.x = this.player.view.x;
    icon.y = this.player.view.y;

    this.pointLayer.addChild(icon);

    const targetX = this.hudRefs?.scoreText?.x ?? 40;
    const targetY = (this.hudRefs?.scoreText?.y ?? 20) + 10;

    gsap.to(icon, {
      x: targetX,
      y: targetY,
      alpha: 0,
      duration: 0.6,
      ease: 'power1.out',
      onComplete: () => {
        this.pointLayer.removeChild(icon);
      },
    });
  }
}

