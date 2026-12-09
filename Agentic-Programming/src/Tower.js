class Tower {
  static TYPES = {
    pulse: { name: 'Pulse', cost: 50, damage: 10, range: 125, fireRate: 650, color: 0x42caff },
    cannon: { name: 'Cannon', cost: 100, damage: 30, range: 145, fireRate: 1200, color: 0xffb84d }
  };

  constructor(scene, x, y, type = 'pulse') {
    const config = Tower.TYPES[type] || Tower.TYPES.pulse;
    this.scene = scene;
    this.type = type;
    this.cost = config.cost;
    this.damage = config.damage;
    this.rangeValue = config.range;
    this.fireRate = config.fireRate;
    this.x = x;
    this.y = y;
    this.cooldown = 0;
    this.body = scene.add.circle(x, y, 16, config.color);
    this.body.setStrokeStyle(3, 0xb9f1ff);
    this.range = scene.add.circle(x, y, this.rangeValue, config.color, 0.06);
    this.range.setStrokeStyle(1, config.color, 0.28);
  }

  update(delta, enemies) {
    this.cooldown -= delta;
    if (this.cooldown > 0) return;
    const target = enemies
      .filter(enemy => enemy.alive)
      .sort((a, b) => Phaser.Math.Distance.Between(this.x, this.y, b.body.x, b.body.y)
        - Phaser.Math.Distance.Between(this.x, this.y, a.body.x, a.body.y))
      .find(enemy => enemy.body && enemy.body.active && Phaser.Math.Distance.Between(this.x, this.y, enemy.body.x, enemy.body.y) <= this.rangeValue);
    if (!target) return;
    this.cooldown = this.fireRate;
    if (!target.alive) return;
    target.takeDamage(this.damage);
    const beam = this.scene.add.line(0, 0, this.x, this.y, target.body.x, target.body.y, 0xfff36b);
    beam.setLineWidth(3).setOrigin(0).setDepth(2);
    this.scene.tweens.add({ targets: beam, alpha: 0, duration: 130, onComplete: () => beam.destroy() });
  }

  destroy() {
    this.body.destroy();
    this.range.destroy();
  }
}
