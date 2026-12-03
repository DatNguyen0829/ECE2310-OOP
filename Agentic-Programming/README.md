# Circuit Defense

A small Phaser 3 tower-defense prototype based on `DevelopmentDoc.md`.

## Run

Open `index.html` in a browser with internet access so Phaser can load from the jsDelivr CDN. If the browser blocks local scripts, serve this folder with any static file server and open the resulting URL.

## Manual checks

- Click on open ground to place a tower; energy decreases by 50.
- Click on the path, outside the play area, or too close to another tower; no tower is placed.
- Confirm towers target nearby bugs and show a yellow attack beam.
- Confirm defeated bugs award 10 energy and bugs reaching the core remove 20% health.
- Confirm all three waves lead to `SYSTEM SECURED`; reducing core health to zero leads to `PROCESSOR CORE LOST`.
- Confirm the restart control resets the game.

The `logs/` folder contains the developer, evaluator, and tester agent logs.
