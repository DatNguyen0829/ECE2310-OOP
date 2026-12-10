class HUD {
  constructor(scene) {
    this.scene = scene;
    this.status = scene.add.text(18, 16, '', { fontSize: '18px', color: '#e9f1ff', lineSpacing: 5 });
    this.message = scene.add.text(480, 300, '', { fontSize: '30px', color: '#ffffff', align: 'center', fontStyle: 'bold', backgroundColor: '#0b1830', padding: { x: 16, y: 10 } }).setOrigin(0.5).setVisible(false);
    this.restart = scene.add.text(480, 355, 'RESTART', { fontSize: '18px', color: '#71d9ff', backgroundColor: '#142a4c', padding: { x: 12, y: 8 } })
      .setOrigin(0.5).setInteractive({ useHandCursor: true }).setVisible(false);
    this.restart.on('pointerdown', () => scene.scene.restart());
  }

  update(coreHealth, economy, wave, totalWaves, remaining, selectedType) {
    const selection = selectedType ? ` | SELECTED: ${Tower.TYPES[selectedType].name}` : '';
    this.status.setText(`CORE: ${coreHealth}%    ENERGY: ${economy.energy}\nWAVE: ${Math.min(wave, totalWaves)}/${totalWaves}    ENEMIES REMAINING: ${remaining}${selection}`);
  }

  showEnd(won) {
    this.message.setText(won ? 'SYSTEM SECURED' : 'PROCESSOR CORE LOST')
      .setColor(won ? '#68f5b0' : '#ff718f').setVisible(true);
    this.restart.setVisible(true);
  }
}
