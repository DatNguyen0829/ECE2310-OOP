class EconomySystem {
  constructor(initialEnergy) { this.energy = Math.max(0, initialEnergy); }

  canAfford(cost) { return this.energy >= cost; }

  purchase(cost) {
    if (!Number.isFinite(cost) || cost < 0 || !this.canAfford(cost)) return false;
    this.energy = Math.max(0, this.energy - cost);
    return true;
  }

  reward(amount) { this.energy = Math.max(0, this.energy + Math.max(0, amount)); }
}
