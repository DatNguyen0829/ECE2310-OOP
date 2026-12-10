class TargetingSystem {
  static findTarget(tower, enemies) {
    return enemies
      .filter(enemy => enemy.alive && enemy.body && enemy.body.active)
      .filter(enemy => Phaser.Math.Distance.Between(tower.x, tower.y, enemy.body.x, enemy.body.y) <= tower.range)
      .sort((a, b) => Phaser.Math.Distance.Between(tower.x, tower.y, b.body.x, b.body.y)
        - Phaser.Math.Distance.Between(tower.x, tower.y, a.body.x, a.body.y))[0] || null;
  }
}
