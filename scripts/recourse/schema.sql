-- UNASSIGNED / ephemeral verification and abuse limits
CREATE TABLE IF NOT EXISTS challenges(id TEXT PRIMARY KEY,proof TEXT NOT NULL,digest TEXT NOT NULL,expires INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS challenge_expiry ON challenges(expires);
CREATE TABLE IF NOT EXISTS limits(k TEXT NOT NULL,bucket INTEGER NOT NULL,n INTEGER NOT NULL,expires INTEGER NOT NULL,PRIMARY KEY(k,bucket));
CREATE INDEX IF NOT EXISTS limit_expiry ON limits(expires);
