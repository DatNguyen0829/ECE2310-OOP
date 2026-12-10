class WaveManager {
  constructor() {
    this.waves = [
      { bug: 5, malware: 2 },
      { bug: 7, malware: 3 },
      { bug: 8, malware: 5 }
    ];
    this.currentWave = 0;
    this.spawnQueue = [];
    this.spawnTimer = 0;
    this.waveDelay = 0;
    this.spawnInterval = 900;
  }

  startNextWave() {
    if (this.currentWave >= this.waves.length || this.spawnQueue.length > 0) return false;
    const composition = this.waves[this.currentWave];
    this.currentWave += 1;
    this.spawnQueue = [
      ...Array(composition.bug).fill('bug'),
      ...Array(composition.malware).fill('malware')
    ];
    this.spawnTimer = 0;
    this.waveDelay = 0;
    return true;
  }

  createNextEnemy(scene, path) {
    const type = this.spawnQueue.shift();
    if (!type) return null;
    return type === 'malware' ? new MalwareEnemy(scene, path) : new BugEnemy(scene, path);
  }

  update(delta, enemies, scene, path) {
    if (this.hasPendingEnemies()) {
      this.spawnTimer -= delta;
      if (this.spawnTimer <= 0) {
        this.spawnTimer = this.spawnInterval;
        return { enemy: this.createNextEnemy(scene, path), won: false };
      }
      return { enemy: null, won: false };
    }
    if (enemies.some(enemy => enemy.alive)) {
      this.waveDelay = 0;
      return { enemy: null, won: false };
    }
    this.waveDelay += delta;
    if (this.waveDelay <= 1800) return { enemy: null, won: false };
    if (this.hasNextWave()) {
      this.startNextWave();
      return { enemy: null, won: false };
    }
    return { enemy: null, won: true };
  }

  hasPendingEnemies() { return this.spawnQueue.length > 0; }

  nextEnemyType() { return this.spawnQueue.shift() || null; }

  hasNextWave() { return this.currentWave < this.waves.length; }

  get totalWaves() { return this.waves.length; }
}
