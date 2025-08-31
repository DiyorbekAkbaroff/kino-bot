-- New columns already added in 001_create_initial_tables.sql
-- This migration focuses on additional tables and indexes

-- Create favorites table
CREATE TABLE IF NOT EXISTS favorites (
    id SERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    movie_code VARCHAR(20) NOT NULL,
    created_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(user_id, movie_code)
);

-- Create ratings table
CREATE TABLE IF NOT EXISTS ratings (
    id SERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    movie_code VARCHAR(20) NOT NULL,
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(user_id, movie_code)
);

-- Create comments table
CREATE TABLE IF NOT EXISTS comments (
    id SERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    movie_code VARCHAR(20) NOT NULL,
    comment TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Create user_activity table for analytics
CREATE TABLE IF NOT EXISTS user_activity (
    id SERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    action VARCHAR(50) NOT NULL,
    movie_code VARCHAR(20),
    details JSONB,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_favorites_user_id ON favorites(user_id);
CREATE INDEX IF NOT EXISTS idx_favorites_movie_code ON favorites(movie_code);
CREATE INDEX IF NOT EXISTS idx_ratings_user_id ON ratings(user_id);
CREATE INDEX IF NOT EXISTS idx_ratings_movie_code ON ratings(movie_code);
CREATE INDEX IF NOT EXISTS idx_comments_movie_code ON comments(movie_code);
CREATE INDEX IF NOT EXISTS idx_user_activity_user_id ON user_activity(user_id);
CREATE INDEX IF NOT EXISTS idx_user_activity_created_at ON user_activity(created_at);
CREATE INDEX IF NOT EXISTS idx_data_genre ON data(genre);
CREATE INDEX IF NOT EXISTS idx_data_year ON data(year);
CREATE INDEX IF NOT EXISTS idx_data_views ON data(views);

-- Add foreign key constraints (optional, depends on your setup)
-- ALTER TABLE favorites ADD CONSTRAINT fk_favorites_movie FOREIGN KEY (movie_code) REFERENCES data(code);
-- ALTER TABLE ratings ADD CONSTRAINT fk_ratings_movie FOREIGN KEY (movie_code) REFERENCES data(code);
-- ALTER TABLE comments ADD CONSTRAINT fk_comments_movie FOREIGN KEY (movie_code) REFERENCES data(code);
