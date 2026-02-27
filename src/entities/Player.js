import { AnimatedSprite, Container, Graphics, Rectangle, Texture } from 'pixi.js';
import { gsap } from 'gsap';
import { COLORS, GAME_HEIGHT, PHYSICS } from '../core/constants.js';

export class Player {
  constructor(playerSheetTexture) {
    this.container = new Container();
    this.width = 56;
    this.height = 72;

    if (playerSheetTexture) {
      this.sprite = this.createAnimatedSprite(playerSheetTexture);
    } else {
      this.sprite = new Graphics()
        .roundRect(-this.width / 2, -this.height / 2, this.width, this.height, 12)
        .fill(COLORS.player);
    }

    this.container.addChild(this.sprite);

    this.y = GAME_HEIGHT - PHYSICS.groundPadding;
    this.x = 220;

    this.velocityY = 0;
    this.gravity = PHYSICS.gravity;
    this.isGravityFlipped = false;

    this.container.x = this.x;
    this.container.y = this.y;
  }

  get view() {
    return this.container;
  }

  flipGravity() {
    this.isGravityFlipped = !this.isGravityFlipped;
    this.gravity = this.isGravityFlipped ? -PHYSICS.gravity : PHYSICS.gravity;

    const targetY = this.isGravityFlipped
      ? PHYSICS.ceilingPadding
      : GAME_HEIGHT - PHYSICS.groundPadding;

    const direction = targetY < this.y ? -1 : 1;
    this.velocityY = direction * PHYSICS.flipImpulse;

    gsap.killTweensOf(this.container);
    gsap.to(this.container, {
      rotation: this.isGravityFlipped ? Math.PI : 0,
      duration: 0.25,
      ease: 'power2.out',
    });
    gsap.fromTo(
      this.container.scale,
      { y: 0.8 },
      { y: 1, duration: 0.2, ease: 'power1.out' },
    );
  }

  createAnimatedSprite(playerSheetTexture) {
    const baseTexture = playerSheetTexture.baseTexture ?? playerSheetTexture;
    const columns = 6;
    const rows = 3;
    const frameWidth = baseTexture.width / columns;
    const frameHeight = baseTexture.height / rows;

    const frames = [];
    for (let i = 0; i < columns; i += 1) {
      const frame = new Rectangle(i * frameWidth, 0, frameWidth, frameHeight);
      frames.push(new Texture({ baseTexture, frame }));
    }

    const sprite = new AnimatedSprite(frames);
    sprite.anchor.set(0.5);
    sprite.animationSpeed = 0.25;
    sprite.play();

    const targetHeight = 80;
    const scale = targetHeight / frameHeight;
    sprite.scale.set(scale);

    this.width = frameWidth * scale;
    this.height = frameHeight * scale;

    return sprite;
  }

  update(deltaSeconds) {
    this.velocityY += this.gravity * deltaSeconds;

    if (this.velocityY > PHYSICS.maxVelocity) {
      this.velocityY = PHYSICS.maxVelocity;
    } else if (this.velocityY < -PHYSICS.maxVelocity) {
      this.velocityY = -PHYSICS.maxVelocity;
    }

    this.y += this.velocityY * deltaSeconds;

    const minY = PHYSICS.ceilingPadding;
    const maxY = GAME_HEIGHT - PHYSICS.groundPadding;

    if (this.y < minY) {
      this.y = minY;
      this.velocityY = 0;
    } else if (this.y > maxY) {
      this.y = maxY;
      this.velocityY = 0;
    }

    this.container.y = this.y;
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

