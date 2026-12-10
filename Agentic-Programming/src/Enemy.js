class Enemy {
  constructor(scene, points, config) {
    this.scene = scene;
    this.points = points;
    this.type = config.type;
    this.reward = config.reward;
    this.baseDamage = config.damage;
    this.speed = config.speed;
    this.health = config.health;
    this.maxHealth = config.health;
    this.pathIndex = 0;
    this.distanceOnSegment = 0;
    this.isDestroyed = false;
    this.body = scene.add.circle(points[0].x, points[0].y, 13, config.color);
    this.body.setStrokeStyle(2, 0xffb3c1);
    this.healthBar = scene.add.rectangle(points[0].x, points[0].y - 21, 30, 4, 0x55e38e);
  }

  update(delta) {
    if (this.isDestroyed) return;
    let remaining = this.speed * delta / 1000;
    while (remaining > 0 && this.pathIndex < this.points.length - 1) {
      const from = this.points[this.pathIndex];
      const to = this.points[this.pathIndex + 1];
      const length = Phaser.Math.Distance.Between(from.x, from.y, to.x, to.y);
      const available = length - this.distanceOnSegment;
      const step = Math.min(remaining, available);
      this.distanceOnSegment += step;
      remaining -= step;
      if (this.distanceOnSegment >= length) {
        this.pathIndex += 1;
        this.distanceOnSegment = 0;
      }
    }
    if (this.pathIndex >= this.points.length - 1) {
      this.reachCore();
      return;
    }
    const from = this.points[this.pathIndex];
    const to = this.points[this.pathIndex + 1];
    const length = Phaser.Math.Distance.Between(from.x, from.y, to.x, to.y);
    const t = this.distanceOnSegment / length;
    this.body.setPosition(Phaser.Math.Linear(from.x, to.x, t), Phaser.Math.Linear(from.y, to.y, t));
    this.healthBar.setPosition(this.body.x, this.body.y - 21);
  }

  takeDamage(amount) {
    if (this.isDestroyed || !Number.isFinite(amount) || amount <= 0) return;
    this.health = Math.max(0, this.health - amount);
    this.healthBar.width = Math.max(0, 30 * this.health / this.maxHealth);
    if (this.health <= 0) {
      this.isDestroyed = true;
      this.body.destroy();
      this.healthBar.destroy();
      this.scene.onEnemyDefeated(this);
    }
  }

  reachCore() {
    if (this.isDestroyed) return;
    this.isDestroyed = true;
    this.body.destroy();
    this.healthBar.destroy();
    this.scene.onEnemyReachedCore(this);
  }

  get alive() { return !this.isDestroyed; }
  set alive(value) { this.isDestroyed = !value; }
  get processorDamage() { return this.baseDamage; }
  set processorDamage(value) { this.baseDamage = value; }
  get segment() { return this.pathIndex; }
  set segment(value) { this.pathIndex = value; }
}

class BugEnemy extends Enemy {
  constructor(scene, points) {
    super(scene, points, { type: 'bug', health: 40, reward: 10, damage: 1, speed: 78, color: 0xff496c });
  }
}

class MalwareEnemy extends Enemy {
  constructor(scene, points) {
    super(scene, points, { type: 'malware', health: 100, reward: 25, damage: 2, speed: 45, color: 0xb875ff });
  }
}
