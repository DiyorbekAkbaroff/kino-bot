-- Create users table
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    user_id BIGINT UNIQUE NOT NULL,
    first_name VARCHAR(255),
    last_name VARCHAR(255),
    username VARCHAR(255),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Create main data table for movies
CREATE TABLE IF NOT EXISTS data (
    id SERIAL PRIMARY KEY,
    code VARCHAR(20) UNIQUE NOT NULL,
    file_id TEXT NOT NULL,
    file_name TEXT NOT NULL,
    description TEXT,
    genre VARCHAR(100),
    year INTEGER,
    duration VARCHAR(20),
    trailer TEXT,
    views INTEGER DEFAULT 0,
    poster_url TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_data_code ON data(code);
CREATE INDEX IF NOT EXISTS idx_data_file_name ON data(file_name);
CREATE INDEX IF NOT EXISTS idx_users_user_id ON users(user_id);
