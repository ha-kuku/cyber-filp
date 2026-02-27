export const GAME_WIDTH = 960;
export const GAME_HEIGHT = 540;

export const COLORS = {
  background: 0x050816, // 다크 네이비
  player: 0x19e5ff, // 네온 블루
  danger: 0xff3b81,
};

export const PHYSICS = {
  gravity: 2600, // px/s^2
  maxVelocity: 2200, // px/s
  flipImpulse: 1500, // 중력 반전 시 초기 속도 보정
  groundPadding: 40,
  ceilingPadding: 40,
};

export const SCROLL = {
  baseSpeed: 320, // px/s
  speedIncreasePerSecond: 22, // 시간 경과에 따른 가속
};

export const GAMEPLAY = {
  obstacleSpawnIntervalBase: 1.4,
  obstacleSpawnIntervalMin: 0.7,
};

