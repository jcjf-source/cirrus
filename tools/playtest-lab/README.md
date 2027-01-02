# Playtest lab

Plays levels and bosses with builds you choose, using the game's own rules, and shows how each build did.

    npm run playtest

This opens http://localhost:8002/tools/playtest-lab/. Press Ctrl+C in the terminal to stop it.

1. **Builds:** make one from a path, or paste a link from the Sandbox for full control over items and stars.
2. **New run:** choose builds, player skill, levels and bosses. Start small: one build, one level, one repeat.
3. **Results:** select a cell to see what killed the hero, damage by source and every run.

## What the player can and cannot do

- It sees red warnings, dodges some of them, releases some third blows perfectly and drinks when low. The four
  numbers for each player skill set how often and how fast. They are guesses until compared with a real person.
- It uses skills in a fixed order for each path, so an unusual build may play worse here than in good hands.
- It heads straight for the objective and the exit. It does not explore or judge whether a level is fun.
- Compare builds with each other. Do not read one clear time as what a person would need.

Levels with enemies that are not in the game yet are listed but cannot be chosen.

## Results

- **Stuck** means 60 seconds without moving on or doing damage. It may be a fault in the level or in the player.
- **Out of time** is 10 minutes for a level and 5 for a boss.
- Builds and results stay in `data/`, which Git ignores.

## Files

`bot.mjs` is the player, `play.mjs` one run, `books.mjs` the builds and levels to choose from, `worker.mjs` a game process,
and `../playtest-lab.mjs` the server.
