# Development Doc

This is a development doc for developing a simple 2D tower-defense game, Circuit Defense.

## Purpose
Circuit Defense is a simple 2D tower-defense game developed with JavaScript and Phaser. The player protects a processor core from incoming digital bugs by placing defensive towers near a fixed path.

Enemies enter from one side of the map and travel toward the processor core. The player spends energy credits to place towers. Towers automatically detect enemies within range and attack them. The player wins by surviving all waves and loses if the processor core reaches zero health.

## Design

The player's objective is to prevent enemies from reaching the processor core.

The player must:

    1. Observe enemies moving along the path.

    2. Place towers in legal locations.

    3. Spend energy credits carefully.

    4. Allow towers to automatically target and attack enemies.

    5. Survive all three waves.

The game should display:

    1. The map and enemy path

    2. Active enemies

    3. Player towers

    4. Tower attack effects

    5. Processor health

    6. Energy credits

    7. Current wave number

    8. Number of remaining enemies

    9. Win or lose message

    10. Restart option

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