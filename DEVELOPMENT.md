# Circuit Defense

## Purpose

Circuit Defense is a simple 2D tower-defense game developed with JavaScript and Phaser. The player protects a processor core from incoming digital bugs by placing defensive towers near a fixed path.

Enemies enter from one side of the map and travel toward the processor core. The player spends energy credits to place towers. Towers automatically detect enemies within range and attack them. The player wins by surviving all waves and loses if the processor core reaches zero health.

The purpose of this project is to apply object-oriented programming principles while working with multiple AI coding agents. Each agent will have a focused responsibility, such as implementing code, evaluating the design, or testing the application. The human programmer will review and approve changes between each stage.

Phaser is appropriate for this project because it provides tools for creating browser-based 2D games, including scenes, game objects, input handling, physics, and cameras. Phaser provides official examples and documentation that can be used as references during development. The official Phaser tower-defense tutorial is also useful for understanding common tower-defense mechanics.

References:

- [Phaser learning resources](https://www.phaser.io/learn)
- [Phaser documentation](https://phaser.io/oss/docs)
- [Phaser examples](https://phaser.io/oss/examples)
- [Phaser tower-defense tutorial](https://phaser.io/news/2018/12/tower-defense-tutorial)

## Design

### 2.1 Objective

The player's objective is to prevent enemies from reaching the processor core.

The player must:

1. Observe enemies moving along the path.
2. Place towers in legal locations.
3. Spend energy credits carefully.
4. Allow towers to automatically target and attack enemies.
5. Survive all three waves.

### 2.2 Game Inputs

| Input | Purpose |
|---|---|
| Mouse click | Select a tower or place a tower |
| Mouse movement | Display the selected tower location |
| Restart button | Restart the game after winning or losing |
| Escape key | Return to the menu or cancel tower placement |

### 2.3 Game Outputs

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

### 2.4 Initial Game Constraints

The first version must follow these constraints:

- The map contains one fixed path.
- Towers cannot be placed directly on the path.
- The player cannot spend more energy credits than they currently have.
- Enemies must follow the path in the correct order.
- The game must not create an unlimited number of enemies.
- The game must remain playable when several enemies are active.
- The game must have a clear win condition.
- The game must have a clear lose condition.
- The game must be restartable without refreshing the browser.

### 2.5 Failure Conditions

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

### Game Rules

### 3.1 Processor Core

- Starting health: 10
- Each enemy reaching the processor removes 1 health.
- The player loses when processor health reaches 0.

### 3.2 Energy Credits

- Starting energy: 150
- Destroying an enemy rewards the player with energy.
- Towers require energy to place.
- Energy cannot become negative.

### 3.3 Enemies

#### Bug Enemy

- Health: 40
- Speed: 50 pixels per second
- Reward: 10 energy
- Damage to processor: 1

#### Malware Enemy

- Health: 100
- Speed: 25 pixels per second
- Reward: 25 energy
- Damage to processor: 2

### 3.4 Towers

#### Pulse Tower

- Cost: 50 energy
- Range: 120 pixels
- Damage: 10
- Attack cooldown: 800 milliseconds
- Role: inexpensive general-purpose tower

#### Cannon Tower

- Cost: 100 energy
- Range: 160 pixels
- Damage: 30
- Attack cooldown: 1600 milliseconds
- Role: powerful tower with a slower attack rate

### 3.5 Waves

The first version contains three waves:

| Wave | Bug enemies | Malware enemies |
|---|---:|---:|
| 1 | 5 | 0 |
| 2 | 7 | 1 |
| 3 | 8 | 3 |

A new wave begins only after all enemies from the previous wave have either been destroyed or reached the processor.

### Object-Oriented Design

### 4.1 Main Classes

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

### 4.2 Single Responsibility Principle

Each class should have one primary reason to change.

Examples:

- `EconomySystem` should change when currency rules change.
- `WaveManager` should change when wave composition changes.
- `TargetingSystem` should change when targeting behavior changes.
- `HUD` should change when the user interface changes.
- `Enemy` should change when enemy movement or health behavior changes.

`GameScene` may coordinate these objects, but it should not contain all of their internal logic.

### 4.3 Interface Segregation Principle

Objects should depend only on the behaviors they need.

For example, a tower should not need to know how the HUD displays energy. Instead, the tower can use a small interface such as:

```javascript
class TargetProvider {
    getTargetsInRange(position, range) {}
}
```

A separate economy interface could be:

```javascript
class CurrencyManager {
    canAfford(amount) {}
    spend(amount) {}
    reward(amount) {}
}
```

Tower-placement code only needs to call `canAfford()` and `spend()`. It does not need to know how the HUD displays the player's energy.

### 4.4 Class Features

The game will use inheritance to share common behavior while allowing each type of tower and enemy to have its own statistics.

#### Base `Tower` Class

The `Tower` class represents common behavior shared by all towers.

Properties:

- `x` and `y` position
- `cost`
- `range`
- `damage`
- `attackCooldown`
- `lastAttackTime`

Methods:

- `findTarget(enemies)` finds an enemy within range.
- `canAttack(currentTime)` checks whether the cooldown has expired.
- `attack(target, currentTime)` damages the selected enemy.
- `update(currentTime, enemies)` performs the tower's regular update behavior.

#### `PulseTower` Class

`PulseTower` inherits from `Tower` and provides the statistics for the basic tower.

- Lower cost
- Moderate range
- Moderate damage
- Faster attack cooldown

#### `CannonTower` Class

`CannonTower` inherits from `Tower` and provides the statistics for the stronger tower.

- Higher cost
- Longer range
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

Methods:

- `moveAlongPath(delta)` moves the enemy toward the next point.
- `takeDamage(amount)` reduces the enemy's health.
- `isDefeated()` checks whether the enemy's health is zero.
- `reachBase()` applies damage to the processor.
- `update(delta)` updates movement and state.

#### `BugEnemy` Class

`BugEnemy` inherits from `Enemy` and represents the faster, weaker enemy.

#### `MalwareEnemy` Class

`MalwareEnemy` inherits from `Enemy` and represents the slower, stronger enemy.

Each subclass should primarily define its own statistics. Movement, health reduction, defeat detection, and base damage should remain in the base `Enemy` class unless the behavior is genuinely different.

The same principle applies to towers: `PulseTower` and `CannonTower` should define their differences without duplicating the common targeting and cooldown logic from `Tower`.

### Proposed Class Relationships

```mermaid
classDiagram
    class Enemy {
        +health
        +speed
        +pathIndex
        +takeDamage(amount)
        +update(time, delta)
        +reachBase()
    }

    class BugEnemy
    class MalwareEnemy
    Enemy <|-- BugEnemy
    Enemy <|-- MalwareEnemy

    class Tower {
        +cost
        +range
        +damage
        +cooldown
        +acquireTarget()
        +attack(target)
    }

    class PulseTower
    class CannonTower
    Tower <|-- PulseTower
    Tower <|-- CannonTower

    class TargetingSystem {
        +getTargetsInRange(position, range)
    }

    class EconomySystem {
        +canAfford(cost)
        +spend(cost)
        +reward(amount)
    }

    Tower --> TargetingSystem
    Tower --> EconomySystem
```

### Use Case Diagram

```mermaid
flowchart TD
    Player((Player))
    Player --> Start[Start game]
    Player --> Place[Place tower]
    Player --> Monitor[Monitor health and energy]
    Player --> Survive[Survive enemy waves]
    Place --> Validate[Validate placement]
    Validate --> Spend[Spend energy]
    Spend --> Defend[Defend processor]
    Defend --> Result{All waves defeated?}
    Result -->|Yes| Win[Display victory]
    Result -->|No| Continue[Continue game]
    Continue --> Result
```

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

## Programmer-in-the-Loop

### Agent Pipeline

### Developer Agent

Responsibilities:

- Implement one requested feature or class.
- Follow the architecture in this document.
- Explain which files will be changed.
- Avoid modifying unrelated files.
- Add comments only when they clarify a design decision.

Expected output:

- Description of the implementation
- Files changed
- Assumptions made
- Suggested manual checks

### Evaluator Agent

Responsibilities:

- Review developer changes against this document.
- Check SRP and ISP.
- Look for duplicated responsibilities.
- Identify classes that are too large or tightly coupled.
- Verify that the implementation matches the game rules.

The evaluator should first produce a review instead of automatically rewriting code:

- Passed requirements
- Failed requirements
- Design concerns
- Recommended corrections
- Approval status

### Tester Agent

Responsibilities:

- Run automated tests.
- Launch the game.
- Check core gameplay behavior.
- Test invalid tower placement.
- Test insufficient energy.
- Test enemy movement.
- Test tower targeting.
- Test win and lose conditions.
- Report reproducible failures.

The tester should provide:

- Test command
- Test result
- Expected behavior
- Actual behavior
- Screenshots or video when useful

### Optional Documentation Agent

Responsibilities:

- Update the README.
- Record completed milestones.
- Explain how to run the game.
- Record known limitations.
- Organize screenshots and evidence.

### Agent Communication Rules

Every agent should be given this development document before working.

Agents must:

- Read the development document first.
- Work only within their assigned responsibility.
- Explain changes before making them.
- Avoid changing the architecture without approval.
- Report uncertainty instead of silently guessing.
- Leave the project in a runnable state.
- Use existing naming conventions.
- Avoid adding features that are not required for the current milestone.

The human programmer will decide whether an agent's work is accepted.

### Validation Process

```mermaid
flowchart LR
    A[Human defines task] --> B[Developer implements]
    B --> C[Human reviews changes]
    C --> D[Evaluator checks design]
    D --> E{Approved?}
    E -->|No| B
    E -->|Yes| F[Tester runs tests]
    F --> G{Tests pass?}
    G -->|No| B
    G -->|Yes| H[Human records milestone]
```

The human programmer remains responsible for:

- Selecting tasks
- Reviewing generated code
- Approving changes
- Running the game
- Deciding whether requirements are satisfied
- Committing and pushing completed milestones

### Testing Requirements

### Economy

- The player can afford a tower when energy is sufficient.
- The player cannot purchase a tower when energy is insufficient.
- Energy never becomes negative.
- Destroying an enemy increases energy.

### Enemy Behavior

- Enemies move along the path.
- Enemies lose health when attacked.
- Enemies are removed when health reaches zero.
- Enemies damage the processor when reaching the end of the path.

### Tower Behavior

- Towers attack only enemies within range.
- Towers respect their attack cooldown.
- Towers select a valid target.
- Towers do not attack destroyed enemies.

### Wave Behavior

- Waves spawn the expected number of enemies.
- The next wave does not start prematurely.
- The game ends after the final wave is defeated.

### Game States

- The player loses when processor health reaches zero.
- The player wins after defeating all waves.
- Restarting the game clears the previous game state.

### Project Limitations

The first version will not include:

- Multiplayer
- Online accounts
- Procedurally generated maps
- Multiple maps
- Complex pathfinding
- Tower upgrades
- Save files
- Advanced animations
- Sound effects
- Mobile controls

These features may be added later only after the required version is stable.

### Future Improvements

Possible future improvements include:

- Tower upgrades
- Multiple paths
- More enemy types
- Boss enemies
- Multiple levels
- Sound effects and background music
- Better graphics
- Difficulty settings
- High-score tracking
- A map editor
- A tutorial mode

### MCP and OOP

Model Context Protocol, or MCP, can be related to object-oriented programming because both encourage separation between responsibilities and interaction through defined interfaces. An MCP server can be viewed conceptually as an object or service that exposes specific capabilities to a client. The client does not need to know the internal implementation of the server; it only needs to know the available operations and expected data formats.

This is similar to encapsulation and interface-based programming in OOP. Different MCP servers can provide different capabilities, such as file access, database access, or search, while the AI agent interacts with them through standardized interfaces. This resembles the Interface Segregation Principle because an agent can use only the small set of capabilities it needs instead of depending on one large interface.

| OOP concept | Similar MCP idea |
|---|---|
| Encapsulation | Internal server implementation is hidden |
| Interface | Tools and operations exposed to the client |
| SRP | Each server or tool can have one focused responsibility |
| ISP | Clients use only the capabilities they require |
| Polymorphism | Different servers can provide similar operations through a common protocol |

MCP is outside the required implementation of this game, so it will be explained conceptually rather than added to the project.

### Definition of Completion

The project is complete when:

- The game can be started from a browser.
- The player can place towers.
- Enemies move toward the processor.
- Towers attack enemies.
- Energy and health are correctly tracked.
- The player can win and lose.
- The game can be restarted.
- At least three agents have been used.
- Developer, evaluator, and tester responsibilities are documented.
- Tests and manual validation have been performed.
- Screenshots or video have been placed in the `images/`, `gifs/`, or `video/` folder.
- The project has been pushed to GitHub.

