class GameScene extends Phaser.Scene {
  constructor() { super('GameScene'); }

  create() {
    // 25 health makes the documented three-wave enemy damage (29 total) a
    // reachable lose condition while still allowing defended runs to win.
    this.width = 960; this.height = 600; this.coreHealth = 25; this.energy = 150;
    this.wave = 0; this.totalWaves = 3; this.enemiesToSpawn = 0; this.spawnedThisWave = 0;
    this.spawnTimer = 0; this.waveDelay = 0; this.enemies = []; this.towers = [];
    this.gameOver = false; this.waveTransitioning = false; this.selectedTowerType = null;
    this.path = [
      { x: 15, y: 110 }, { x: 220, y: 110 }, { x: 220, y: 300 },
      { x: 480, y: 300 }, { x: 480, y: 150 }, { x: 760, y: 150 }, { x: 760, y: 460 }, { x: 920, y: 460 }
    ];
    this.drawBoard(); this.createHud(); this.createTowerMenu();
    this.preview = this.add.circle(0, 0, 16, 0x42caff, 0.35).setVisible(false);
    this.previewRange = this.add.circle(0, 0, 125, 0x42caff, 0.06).setVisible(false);
    this.input.on('pointermove', pointer => this.updatePlacementPreview(pointer));
    this.input.on('pointerdown', pointer => this.placeTower(pointer.x, pointer.y));
    this.input.keyboard.on('keydown-ESC', () => this.cancelPlacement());
    this.startNextWave();
  }

  drawBoard() {
    this.add.rectangle(480, 300, 960, 600, 0x0b1830);
    const graphics = this.add.graphics();
    // Build each track layer from filled axis-aligned segments and circles
    // instead of a stroked polyline. Phaser's mitered inside-corner join can
    // expose a background-colored block at the sharp center turn; this filled
    // geometry overlaps every join without changing the movement waypoints.
    const drawContinuousTrack = (color, width) => {
      const radius = width / 2;
      graphics.fillStyle(color, 1);
      for (let index = 1; index < this.path.length; index += 1) {
        const start = this.path[index - 1];
        const end = this.path[index];
        if (start.y === end.y) {
          graphics.fillRect(Math.min(start.x, end.x), start.y - radius, Math.abs(end.x - start.x), width);
        } else if (start.x === end.x) {
          graphics.fillRect(start.x - radius, Math.min(start.y, end.y), width, Math.abs(end.y - start.y));
        }
      }
      this.path.forEach(point => graphics.fillCircle(point.x, point.y, radius));
    };

    drawContinuousTrack(0x263859, 42);
    drawContinuousTrack(0x6e86b4, 3);
    this.add.rectangle(920, 460, 58, 58, 0x50e3a4).setStrokeStyle(4, 0xc7ffe9);
    this.add.text(890, 500, 'CORE', { fontSize: '14px', color: '#c7ffe9' });
    this.add.text(15, 70, 'INCOMING BUGS', { fontSize: '14px', color: '#ff9db2' });
    this.add.text(15, 555, 'Select a tower, then click empty ground to deploy. ESC cancels.', { fontSize: '14px', color: '#91a9cc' });
  }

  createHud() {
    this.hud = this.add.text(18, 16, '', { fontSize: '18px', color: '#e9f1ff', lineSpacing: 5 });
    this.message = this.add.text(480, 300, '', { fontSize: '30px', color: '#ffffff', align: 'center', fontStyle: 'bold', backgroundColor: '#0b1830', padding: { x: 16, y: 10 } }).setOrigin(0.5).setVisible(false);
    this.restart = this.add.text(480, 355, 'RESTART', { fontSize: '18px', color: '#71d9ff', backgroundColor: '#142a4c', padding: { x: 12, y: 8 } })
      .setOrigin(0.5).setInteractive({ useHandCursor: true }).setVisible(false);
    this.restart.on('pointerdown', () => this.scene.restart()); this.updateHud();
  }

  createTowerMenu() {
    this.menu = {};
    this.menu.pulse = this.add.text(690, 18, 'PULSE $50', { fontSize: '15px', color: '#b9f1ff', backgroundColor: '#153b59', padding: { x: 8, y: 5 } }).setInteractive({ useHandCursor: true });
    this.menu.cannon = this.add.text(805, 18, 'CANNON $100', { fontSize: '15px', color: '#ffe0a8', backgroundColor: '#573919', padding: { x: 8, y: 5 } }).setInteractive({ useHandCursor: true });
    this.menu.pulse.on('pointerdown', () => this.selectTower('pulse')); this.menu.cannon.on('pointerdown', () => this.selectTower('cannon'));
  }

  selectTower(type) {
    if (this.gameOver || !Tower.TYPES[type] || this.energy < Tower.TYPES[type].cost) return;
    this.selectedTowerType = type; const config = Tower.TYPES[type];
    this.preview.setFillStyle(config.color).setVisible(true);
    this.previewRange.setStrokeStyle(1, config.color, 0.35).setRadius(config.range).setVisible(true); this.updateHud();
  }

  cancelPlacement() {
    this.selectedTowerType = null; this.preview.setVisible(false); this.previewRange.setVisible(false);
    if (!this.gameOver) this.updateHud();
  }

  updatePlacementPreview(pointer) {
    if (!this.selectedTowerType || this.gameOver) return;
    this.preview.setPosition(pointer.x, pointer.y); this.previewRange.setPosition(pointer.x, pointer.y);
    const legal = this.isLegalPlacement(pointer.x, pointer.y, this.selectedTowerType);
    this.preview.setAlpha(legal ? 0.45 : 0.18); this.previewRange.setAlpha(legal ? 0.12 : 0.04);
  }

  startNextWave() {
    if (this.gameOver || this.waveTransitioning || this.wave >= this.totalWaves) return;
    this.waveTransitioning = true; this.wave += 1; this.spawnedThisWave = 0; this.enemiesToSpawn = 4 + this.wave * 2;
    this.spawnTimer = 0; this.waveDelay = 0; this.waveTransitioning = false; this.updateHud();
  }

  update(_time, delta) {
    if (this.gameOver) return;
    if (this.spawnedThisWave < this.enemiesToSpawn) {
      this.spawnTimer -= delta;
      if (this.spawnTimer <= 0) {
        const type = this.wave >= 2 && this.spawnedThisWave % 3 === 2 ? 'malware' : 'bug';
        this.enemies.push(new Enemy(this, this.path, type)); this.spawnedThisWave += 1; this.spawnTimer = 900;
      }
    } else if (!this.waveTransitioning && this.enemies.every(enemy => !enemy.alive)) {
      this.waveDelay += delta;
      if (this.waveDelay > 1800) { if (this.wave < this.totalWaves) this.startNextWave(); else this.endGame(true); }
    }
    this.enemies.forEach(enemy => enemy.update(delta)); this.towers.forEach(tower => tower.update(delta, this.enemies));
    this.enemies = this.enemies.filter(enemy => enemy.alive); this.updateHud();
  }

  isLegalPlacement(x, y, type = this.selectedTowerType) {
    if (this.gameOver || !type || y < 85 || y > 535 || x < 25 || x > 935) return false;
    const onPath = this.path.slice(0, -1).some((point, index) => this.distanceToSegment(x, y, point, this.path[index + 1]) < 32);
    const tooClose = this.towers.some(tower => Phaser.Math.Distance.Between(x, y, tower.x, tower.y) < 42);
    return !onPath && !tooClose && this.energy >= Tower.TYPES[type].cost;
  }

  distanceToSegment(x, y, a, b) {
    const dx = b.x - a.x; const dy = b.y - a.y; const lengthSquared = dx * dx + dy * dy;
    if (lengthSquared === 0) return Phaser.Math.Distance.Between(x, y, a.x, a.y);
    const t = Phaser.Math.Clamp(((x - a.x) * dx + (y - a.y) * dy) / lengthSquared, 0, 1);
    return Phaser.Math.Distance.Between(x, y, a.x + t * dx, a.y + t * dy);
  }

  placeTower(x, y) {
    if (!this.isLegalPlacement(x, y)) return;
    const type = this.selectedTowerType; this.energy = Math.max(0, this.energy - Tower.TYPES[type].cost);
    this.towers.push(new Tower(this, x, y, type)); this.cancelPlacement();
  }

  onEnemyDefeated(enemy) { this.energy = Math.max(0, this.energy + enemy.reward); }

  onEnemyReachedCore(enemy) {
    this.coreHealth = Math.max(0, this.coreHealth - enemy.processorDamage);
    if (this.coreHealth === 0) this.endGame(false);
  }

  endGame(won) {
    if (this.gameOver) return; this.gameOver = true; this.cancelPlacement();
    this.message.setText(won ? 'SYSTEM SECURED' : 'PROCESSOR CORE LOST').setVisible(true); this.message.setColor(won ? '#68f5b0' : '#ff718f'); this.restart.setVisible(true);
  }

  updateHud() {
    if (!this.hud) return;
    const remaining = this.enemies.filter(enemy => enemy.alive).length + Math.max(0, this.enemiesToSpawn - this.spawnedThisWave);
    const selection = this.selectedTowerType ? ` | SELECTED: ${Tower.TYPES[this.selectedTowerType].name}` : '';
    this.hud.setText(`CORE: ${this.coreHealth}%    ENERGY: ${this.energy}\nWAVE: ${Math.min(this.wave, this.totalWaves)}/${this.totalWaves}    BUGS REMAINING: ${remaining}${selection}`);
  }
}
