-- Safe to run again: nothing here drops or changes existing rows.

-- id is the SHA-256 of a random key that stays in the player's browser.
-- hidden = 1 keeps a player off every board, including later runs.
CREATE TABLE IF NOT EXISTS players (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  hidden INTEGER NOT NULL DEFAULT 0
);

-- Crown Runs under way. A run is removed once its score is in.
CREATE TABLE IF NOT EXISTS runs (
  id TEXT PRIMARY KEY,
  player TEXT NOT NULL,
  board TEXT NOT NULL,
  tier INTEGER NOT NULL,
  started INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS runs_started ON runs (started);

-- One row per player and board: their best run.
CREATE TABLE IF NOT EXISTS scores (
  player TEXT NOT NULL,
  board TEXT NOT NULL,
  tier INTEGER NOT NULL,
  ms INTEGER NOT NULL,
  hits INTEGER NOT NULL,
  flasks INTEGER NOT NULL,
  version TEXT,
  at INTEGER NOT NULL,
  PRIMARY KEY (player, board)
);
CREATE INDEX IF NOT EXISTS scores_rank ON scores (board, tier DESC, ms, at);
