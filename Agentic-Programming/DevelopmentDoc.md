# Development Doc

This is a development doc for developing a simple 2D tower-defense game, Circuit Defense.

## Purpose
Circuit Defense is a simple 2D tower-defense game developed with JavaScript and Phaser. The player protects a processor core from incoming digital bugs by placing defensive towers near a fixed path.

Enemies enter from one side of the map and travel toward the processor core. The player spends energy credits to place towers. Towers automatically detect enemies within range and attack them. The player wins by surviving all waves and loses if the processor core reaches zero health.

## Design

### Objective
The player's objective is to prevent enemies from reaching the processor core.

The player must:

1. Observe enemies moving along the path.
2. Place towers in legal locations.
3. Spend energy credits carefully.
4. Allow towers to automatically target and attack enemies.
5. Survive all three waves.

### Game Inputs

| Input | Purpose |
|---|---|
| Mouse click | Select a tower or place a tower |
| Mouse movement | Display the selected tower location |
| Restart button | Restart the game after winning or losing |
| Escape key | Return to the menu or cancel tower placement |

### Game Outputs
The game displays:

- The map and enemy path
- Active enemies
- Player towers
- Tower attack effects
- Processor health
- Energy credits
- Current wave number
- Number of remaining enemies
- Win or lose message
- Restart option

### Failure Conditions
The program should treat the following as failures:

- An enemy becomes stuck and never reaches the processor or exits the map.
- A tower attacks an enemy outside its range.
- A tower attacks an enemy after the enemy has been destroyed.
- The player can place towers on top of the path.
- The player's energy becomes negative.
- The processor health becomes negative.
- The wave manager creates duplicate waves.
- The restart button leaves old enemies or towers active.
- The game crashes when an enemy or tower is removed.

### Waves

The game contains three waves:

| Wave | Bug enemies | Malware enemies |
|---|---:|---:|
| 1 | 5 | 2 |
| 2 | 7 | 3 |
| 3 | 8 | 5 |

A new wave begins only after all enemies from the previous wave have either been destroyed or reached the processor.

### Enemies

#### Bug Enemy

- Health: 40
- Reward: 10 energy
- Damage to processor: 1
- Description: Fast but fragile enemy

#### Malware Enemy

- Health: 100
- Reward: 25 energy
- Damage to processor: 2
- Description: Slow but tanky enemy

### Towers

#### Pulse Tower

- Cost: 50 energy
- Damage: 10
- Role: inexpensive general-purpose tower

#### Cannon Tower

- Cost: 100 energy
- Damage: 30
- Role: powerful tower with a slower attack rate and smaller range

### Class Design

The project design will be implement via these listed main classes:

| Class | Responsibility |
|---|---|
| `Enemy` | Stores enemy health, speed, position, and path movement |
| `BugEnemy` | Defines the behavior of the faster basic enemy |
| `MalwareEnemy` | Defines the behavior of the stronger slower enemy |
| `Tower` | Stores common tower properties and attack behavior |
| `PulseTower` | Defines Pulse Tower statistics |
| `CannonTower` | Defines Cannon Tower statistics |
| `WaveManager` | Creates and tracks enemy waves |
| `TargetingSystem` | Finds valid targets within tower range |
| `EconomySystem` | Manages energy credits and purchases |
| `HUD` | Displays health, energy, wave, and game messages |
| `GameScene` | Coordinates game objects and the game loop |

Note that `PulseTower` and `CannonTower` will inherit from the base class `Tower`, and similarly, 
`BugEnemy` and `MalwareEnemy` will inherit from the base class `Enemy`.

#### Base `Tower` Class

The `Tower` class represents common behavior shared by all towers.

Properties:

- `x` and `y` position
- `cost`
- `range`
- `damage`
- `attackCooldown`
- `lastAttackTime`

#### `PulseTower` Class

`PulseTower` inherits from `Tower` and provides the statistics for the basic tower.

- Lower cost
- Moderate range
- Moderate damage
- Faster attack cooldown

#### `CannonTower` Class

`CannonTower` inherits from `Tower` and provides the statistics for the stronger tower.

- Higher cost
- Short range
- Higher damage
- Slower attack cooldown

#### Base `Enemy` Class

The `Enemy` class represents behavior shared by all enemies.

Properties:

- `health`
- `maxHealth`
- `speed`
- `reward`
- `baseDamage`
- `pathIndex`
- `isDestroyed`

#### `BugEnemy` Class

`BugEnemy` inherits from `Enemy` and represents the faster, weaker enemy.

#### `MalwareEnemy` Class

`MalwareEnemy` inherits from `Enemy` and represents the slower, stronger enemy.

Each subclass should primarily define its own statistics. Movement, health reduction, defeat detection, and base damage should remain in the base `Enemy` class unless the behavior is genuinely different.

The same principle applies to towers: `PulseTower` and `CannonTower` should define their differences without duplicating the common targeting and cooldown logic from `Tower`.

### Game Loop

1. The player starts the game.
2. The game initializes the map, processor, energy, and wave manager.
3. The wave manager spawns enemies.
4. Enemies move along the path.
5. The player places towers.
6. Towers request valid targets from the targeting system.
7. Towers attack enemies within range.
8. Destroyed enemies reward energy.
9. Enemies reaching the processor reduce processor health.
10. The game checks for victory or defeat.
11. The next wave begins if appropriate.
12. The game displays a victory or defeat screen.

## Programmer-in-the-Loop with Agents

The project will use at least three specialized AI coding agents.

Agent 1: Developer Agent

Responsibility:

    Implement one requested feature or class.

    Follow the architecture in this development document.

    Explain which files will be changed.

    Avoid modifying unrelated files.

    Add comments only when they clarify a design decision.

Expected output:

    A description of the implementation.

    The files changed.

    Any assumptions made.

    Suggested manual checks.

Agent 2: Evaluator Agent

Responsibility:

    Review the developer's changes against this development document.

    Check SRP and ISP.

    Look for duplicated responsibilities.

    Identify classes that are too large or tightly coupled.

    Verify that the implementation matches the game rules.

The evaluator should not automatically rewrite the code. It should first produce a review containing:

    Passed requirements

    Failed requirements

    Design concerns

    Recommended corrections

    Whether the implementation is approved

Agent 3: Tester Agent

Responsibility:

    Run automated tests.

    Launch the game.

    Check core gameplay behavior.

    Test invalid tower placement.

    Test insufficient energy.

    Test enemy movement.

    Test tower targeting.

    Test win and lose conditions.

    Report reproducible failures.

The tester should provide:

    Test command

    Test result

    Expected behavior

    Actual behavior

    Screenshots or video when useful

All agents should have their own logs, and these should be placed in a logs/ folder.