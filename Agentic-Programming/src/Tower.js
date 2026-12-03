class Tower {
  static COST = 50;
  static RANGE = 125;
  static FIRE_RATE = 650;

  constructor(scene, x, y) {
    this.scene = scene;
    this.x = x;
    this.y = y;
    this.cooldown = 0;
    this.body = scene.add.circle(x, y, 16, 0x42caff);
    this.body.setStrokeStyle(3, 0xb9f1ff);
    this.range = scene.add.circle(x, y, Tower.RANGE, 0x42caff, 0.06);
    this.range.setStrokeStyle(1, 0x42caff, 0.28);
  }

  update(delta, enemies) {
    this.cooldown -= delta;
    if (this.cooldown > 0) return;
    const target = enemies
      .filter(enemy => enemy.alive)
      .sort((a, b) => Phaser.Math.Distance.Between(this.x, this.y, b.body.x, b.body.y)
        - Phaser.Math.Distance.Between(this.x, this.y, a.body.x, a.body.y))
      .find(enemy => Phaser.Math.Distance.Between(this.x, this.y, enemy.body.x, enemy.body.y) <= Tower.RANGE);
    if (!target) return;
    this.cooldown = Tower.FIRE_RATE;
    target.takeDamage(25);
    const beam = this.scene.add.line(0, 0, this.x, this.y, target.body.x, target.body.y, 0xfff36b);
    beam.setLineWidth(3).setOrigin(0).setDepth(2);
    this.scene.tweens.add({ targets: beam, alpha: 0, duration: 130, onComplete: () => beam.destroy() });
  }

  destroy() {
    this.body.destroy();
    this.range.destroy();
  }
}
