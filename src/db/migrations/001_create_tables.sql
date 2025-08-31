CREATE TABLE IF NOT EXISTS data (
    id SERIAL PRIMARY KEY,
    code INTEGER UNIQUE NOT NULL,
    file_id TEXT NOT NULL,
    file_name TEXT,
    trailer TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    user_id BIGINT UNIQUE NOT NULL,
    username TEXT,
    joined_at TIMESTAMP DEFAULT NOW()
);
