class Tower {
  static CONFIGS = {
    pulse: { name: 'Pulse', cost: 50, damage: 10, range: 125, fireRate: 650, color: 0x42caff },
    cannon: { name: 'Cannon', cost: 100, damage: 30, range: 145, fireRate: 1200, color: 0xffb84d }
  };

  static get TYPES() { return Tower.CONFIGS; }

  constructor(scene, x, y, config) {
    this.scene = scene;
    this.type = config.type;
    this.cost = config.cost;
    this.damage = config.damage;
    this.range = config.range;
    this.fireRate = config.fireRate;
    this.x = x;
    this.y = y;
    this.attackCooldown = 0;
    this.lastAttackTime = 0;
    this.body = scene.add.circle(x, y, 16, config.color);
    this.body.setStrokeStyle(3, 0xb9f1ff);
    this.rangeIndicator = scene.add.circle(x, y, this.range, config.color, 0.06);
    this.rangeIndicator.setStrokeStyle(1, config.color, 0.28);
  }

  update(delta, enemies) {
    this.attackCooldown = Math.max(0, this.attackCooldown - delta);
    if (this.attackCooldown > 0) return;
    const target = TargetingSystem.findTarget(this, enemies);
    if (!target) return;
    this.attackCooldown = this.fireRate;
    this.lastAttackTime = this.scene.time.now;
    target.takeDamage(this.damage);
    const beam = this.scene.add.line(0, 0, this.x, this.y, target.body.x, target.body.y, 0xfff36b);
    beam.setLineWidth(3).setOrigin(0).setDepth(2);
    this.scene.tweens.add({ targets: beam, alpha: 0, duration: 130, onComplete: () => beam.destroy() });
  }

  destroy() {
    this.body.destroy();
    this.rangeIndicator.destroy();
  }

  get cooldown() { return this.attackCooldown; }
  set cooldown(value) { this.attackCooldown = value; }
}

class PulseTower extends Tower {
  constructor(scene, x, y) {
    super(scene, x, y, { type: 'pulse', ...Tower.CONFIGS.pulse });
  }
}

class CannonTower extends Tower {
  constructor(scene, x, y) {
    super(scene, x, y, { type: 'cannon', ...Tower.CONFIGS.cannon });
  }
}
