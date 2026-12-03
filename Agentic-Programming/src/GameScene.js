class GameScene extends Phaser.Scene {
  constructor() { super('GameScene'); }

  create() {
    this.width = 960;
    this.height = 600;
    this.coreHealth = 100;
    this.energy = 150;
    this.wave = 0;
    this.totalWaves = 3;
    this.enemiesToSpawn = 0;
    this.spawnedThisWave = 0;
    this.spawnTimer = 0;
    this.waveDelay = 0;
    this.enemies = [];
    this.towers = [];
    this.gameOver = false;
    this.path = [
      { x: 15, y: 110 }, { x: 220, y: 110 }, { x: 220, y: 300 },
      { x: 480, y: 300 }, { x: 480, y: 150 }, { x: 760, y: 150 }, { x: 760, y: 460 }, { x: 920, y: 460 }
    ];
    this.drawBoard();
    this.createHud();
    this.input.on('pointerdown', pointer => this.placeTower(pointer.x, pointer.y));
    this.startNextWave();
  }

  drawBoard() {
    this.add.rectangle(480, 300, 960, 600, 0x0b1830);
    const graphics = this.add.graphics();
    graphics.lineStyle(42, 0x263859).beginPath();
    graphics.moveTo(this.path[0].x, this.path[0].y);
    this.path.slice(1).forEach(point => graphics.lineTo(point.x, point.y));
    graphics.strokePath().lineStyle(3, 0x6e86b4).beginPath();
    graphics.moveTo(this.path[0].x, this.path[0].y);
    this.path.slice(1).forEach(point => graphics.lineTo(point.x, point.y));
    graphics.strokePath();
    this.add.rectangle(920, 460, 58, 58, 0x50e3a4).setStrokeStyle(4, 0xc7ffe9);
    this.add.text(890, 500, 'CORE', { fontSize: '14px', color: '#c7ffe9' });
    this.add.text(15, 70, 'INCOMING BUGS', { fontSize: '14px', color: '#ff9db2' });
    this.add.text(15, 555, 'Click empty ground to deploy a tower (50 energy)', { fontSize: '14px', color: '#91a9cc' });
  }

  createHud() {
    this.hud = this.add.text(18, 16, '', { fontSize: '18px', color: '#e9f1ff', lineSpacing: 5 });
    this.message = this.add.text(480, 300, '', { fontSize: '30px', color: '#ffffff', align: 'center' }).setOrigin(0.5);
    this.restart = this.add.text(480, 355, '', { fontSize: '18px', color: '#71d9ff', backgroundColor: '#142a4c', padding: { x: 12, y: 8 } })
      .setOrigin(0.5).setInteractive({ useHandCursor: true }).setVisible(false);
    this.restart.on('pointerdown', () => this.scene.restart());
    this.updateHud();
  }

  startNextWave() {
    this.wave += 1;
    this.spawnedThisWave = 0;
    this.enemiesToSpawn = 4 + this.wave * 2;
    this.spawnTimer = 0;
    this.updateHud();
  }

  update(_time, delta) {
    if (this.gameOver) return;
    if (this.spawnedThisWave < this.enemiesToSpawn) {
      this.spawnTimer -= delta;
      if (this.spawnTimer <= 0) {
        this.enemies.push(new Enemy(this, this.path, 48 + this.wave * 8, 50 + this.wave * 15));
        this.spawnedThisWave += 1;
        this.spawnTimer = 900;
      }
    } else if (this.enemies.filter(enemy => enemy.alive).length === 0) {
      this.waveDelay += delta;
      if (this.wave < this.totalWaves && this.waveDelay > 1800) {
        this.waveDelay = 0;
        this.startNextWave();
      } else if (this.wave === this.totalWaves && this.waveDelay > 1800) {
        this.endGame(true);
      }
    }
    this.enemies.forEach(enemy => enemy.update(delta));
    this.towers.forEach(tower => tower.update(delta, this.enemies));
    this.enemies = this.enemies.filter(enemy => enemy.alive);
    this.updateHud();
  }

  placeTower(x, y) {
    if (this.gameOver || y < 85 || y > 535 || x < 25 || x > 935) return;
    const onPath = this.path.some((point, index) => index < this.path.length - 1 &&
      Phaser.Geom.Intersects.LineToRectangle(new Phaser.Geom.Line(point.x, point.y, this.path[index + 1].x, this.path[index + 1].y), new Phaser.Geom.Rectangle(x - 20, y - 20, 40, 40)));
    const tooClose = this.towers.some(tower => Phaser.Math.Distance.Between(x, y, tower.x, tower.y) < 42);
    if (onPath || tooClose || this.energy < Tower.COST) return;
    this.energy -= Tower.COST;
    this.towers.push(new Tower(this, x, y));
  }

  onEnemyDefeated() { this.energy += 10; }

  onEnemyReachedCore() {
    this.coreHealth = Math.max(0, this.coreHealth - 20);
    if (this.coreHealth === 0) this.endGame(false);
  }

  endGame(won) {
    this.gameOver = true;
    this.message.setText(won ? 'SYSTEM SECURED' : 'PROCESSOR CORE LOST');
    this.message.setColor(won ? '#68f5b0' : '#ff718f');
    this.restart.setVisible(true);
  }

  updateHud() {
    if (!this.hud) return;
    const remaining = this.enemies.filter(enemy => enemy.alive).length + Math.max(0, this.enemiesToSpawn - this.spawnedThisWave);
    this.hud.setText(`CORE: ${this.coreHealth}%    ENERGY: ${this.energy}\nWAVE: ${Math.min(this.wave, this.totalWaves)}/${this.totalWaves}    BUGS REMAINING: ${remaining}`);
  }
}
