import { Container, Sprite } from 'pixi.js';
import { SCROLL } from '../core/constants.js';

export class ParallaxBackground {
  constructor(app, textures) {
    this.app = app;
    this.textures = textures;
    this.container = new Container();

    this.layers = {
      far: null,
      topGround: null,
      bottomGround: null,
    };
    this.scrollSpeed = SCROLL.baseSpeed;

    this.createTextureLayers();
  }

  createTextureLayers() {
    const { renderer } = this.app;
    const width = renderer.width;
    const height = renderer.height;

    const farTexture = this.textures.farBackground;
    const groundTexture = this.textures.nearBackground ?? farTexture;

    this.layers.far = this.createLoopSpritesFullHeight(
      width,
      height,
      farTexture,
      0.3,
    );

    const groundHeight = Math.round(height * 0.2);
    this.layers.topGround = this.createGroundStrip(
      width,
      groundHeight,
      groundTexture,
      0.7,
      'top',
    );
    this.layers.bottomGround = this.createGroundStrip(
      width,
      groundHeight,
      groundTexture,
      1,
      'bottom',
    );

    this.container.removeChildren();
    this.container.addChild(
      this.layers.far.container,
      this.layers.topGround.container,
      this.layers.bottomGround.container,
    );
  }

  createLoopSpritesFullHeight(width, height, texture, depthFactor) {
    const container = new Container();

    const spriteA = new Sprite(texture);
    const spriteB = new Sprite(texture);

    this.fitSpriteHeight(spriteA, height);
    this.fitSpriteHeight(spriteB, height);

    spriteA.x = 0;
    spriteB.x = spriteA.width;

    container.addChild(spriteA, spriteB);

    return {
      container,
      spriteA,
      spriteB,
      texture,
      depthFactor,
    };
  }

  createGroundStrip(width, stripHeight, texture, depthFactor, position) {
    const container = new Container();

    const spriteA = new Sprite(texture);
    const spriteB = new Sprite(texture);

    this.fitSpriteHeight(spriteA, stripHeight);
    this.fitSpriteHeight(spriteB, stripHeight);

    spriteA.x = 0;
    spriteB.x = spriteA.width;

    if (position === 'top') {
      spriteA.y = 0;
      spriteB.y = 0;
    } else {
      const { renderer } = this.app;
      const y = renderer.height - stripHeight;
      spriteA.y = y;
      spriteB.y = y;
    }

    container.addChild(spriteA, spriteB);

    return {
      container,
      spriteA,
      spriteB,
      texture,
      depthFactor,
      stripHeight,
      position,
    };
  }

  fitSpriteHeight(sprite, targetHeight) {
    if (!sprite.texture?.baseTexture) return;
    const baseHeight = sprite.texture.baseTexture.height || 1;
    const scale = targetHeight / baseHeight;
    sprite.scale.set(scale);
  }

  resize() {
    const { renderer } = this.app;
    const height = renderer.height;

    if (this.layers.far) {
      this.fitSpriteHeight(this.layers.far.spriteA, height);
      this.fitSpriteHeight(this.layers.far.spriteB, height);
      this.layers.far.spriteA.x = 0;
      this.layers.far.spriteB.x = this.layers.far.spriteA.width;
    }

    const groundHeight = Math.round(height * 0.2);

    ['topGround', 'bottomGround'].forEach((key) => {
      const layer = this.layers[key];
      if (!layer) return;

      this.fitSpriteHeight(layer.spriteA, groundHeight);
      this.fitSpriteHeight(layer.spriteB, groundHeight);

      layer.spriteA.x = 0;
      layer.spriteB.x = layer.spriteA.width;
      layer.stripHeight = groundHeight;

      if (layer.position === 'top') {
        layer.spriteA.y = 0;
        layer.spriteB.y = 0;
      } else {
        const y = height - groundHeight;
        layer.spriteA.y = y;
        layer.spriteB.y = y;
      }
    });
  }

  setScrollSpeed(speed) {
    this.scrollSpeed = speed;
  }

  update(deltaSeconds) {
    const allLayers = [
      this.layers.far,
      this.layers.topGround,
      this.layers.bottomGround,
    ].filter(Boolean);

    allLayers.forEach((layer) => {
      const layerSpeed = this.scrollSpeed * layer.depthFactor;
      const move = layerSpeed * deltaSeconds;

      layer.spriteA.x -= move;
      layer.spriteB.x -= move;

      const width = layer.spriteA.width;

      if (layer.spriteA.x + width <= 0) {
        layer.spriteA.x = layer.spriteB.x + width;
      }
      if (layer.spriteB.x + width <= 0) {
        layer.spriteB.x = layer.spriteA.x + width;
      }
    });
  }
}

