export class CollisionSystem {
  static intersectsAABB(a, b) {
    return !(
      a.x + a.width < b.x ||
      a.x > b.x + b.width ||
      a.y + a.height < b.y ||
      a.y > b.y + b.height
    );
  }

  checkPlayerVsObstacles(player, obstacleHitboxes) {
    const playerBounds = player.getBounds();
    return obstacleHitboxes.some((box) => CollisionSystem.intersectsAABB(playerBounds, box));
  }
}

