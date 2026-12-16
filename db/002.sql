CREATE TABLE IF NOT EXISTS recovery_codes (
  user INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  hash TEXT NOT NULL,
  expires INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS active_sessions ON sessions(user, expires);
