import pool from "../config/db.js";
import logger from "../utils/logger.js";

class RatingService {
    async addRating(userId, movieCode, rating) {
        try {
            const query = `
                INSERT INTO ratings (user_id, movie_code, rating, created_at)
                VALUES ($1, $2, $3, NOW())
                ON CONFLICT (user_id, movie_code) 
                DO UPDATE SET 
                    rating = EXCLUDED.rating,
                    updated_at = NOW()
                RETURNING *
            `;
            const result = await pool.query(query, [userId, movieCode, rating]);
            return result.rows[0];
        } catch (error) {
            logger.error('Error adding rating:', error);
            throw error;
        }
    }

    async getUserRating(userId, movieCode) {
        try {
            const query = `
                SELECT rating FROM ratings 
                WHERE user_id = $1 AND movie_code = $2
                LIMIT 1
            `;
            const result = await pool.query(query, [userId, movieCode]);
            return result.rows[0]?.rating || 0;
        } catch (error) {
            logger.error('Error getting user rating:', error);
            return 0;
        }
    }

    async getAverageRating(movieCode) {
        try {
            const query = `
                SELECT AVG(rating)::NUMERIC(3,2) as avg_rating, COUNT(*) as total_ratings
                FROM ratings 
                WHERE movie_code = $1
            `;
            const result = await pool.query(query, [movieCode]);
            const avgRating = parseFloat(result.rows[0].avg_rating) || 0;
            return Math.round(avgRating * 10) / 10; // Round to 1 decimal place
        } catch (error) {
            logger.error('Error getting average rating:', error);
            return 0;
        }
    }

    async getMovieRatingStats(movieCode) {
        try {
            const query = `
                SELECT 
                    AVG(rating)::NUMERIC(3,2) as avg_rating,
                    COUNT(*) as total_ratings,
                    COUNT(CASE WHEN rating = 5 THEN 1 END) as five_stars,
                    COUNT(CASE WHEN rating = 4 THEN 1 END) as four_stars,
                    COUNT(CASE WHEN rating = 3 THEN 1 END) as three_stars,
                    COUNT(CASE WHEN rating = 2 THEN 1 END) as two_stars,
                    COUNT(CASE WHEN rating = 1 THEN 1 END) as one_star
                FROM ratings 
                WHERE movie_code = $1
            `;
            const result = await pool.query(query, [movieCode]);
            return result.rows[0];
        } catch (error) {
            logger.error('Error getting movie rating stats:', error);
            return null;
        }
    }

    async getTopRatedMovies(limit = 10) {
        try {
            const query = `
                SELECT d.*, AVG(r.rating)::NUMERIC(3,2) as avg_rating, COUNT(r.rating) as rating_count
                FROM data d
                LEFT JOIN ratings r ON d.code = r.movie_code
                GROUP BY d.id, d.code, d.file_id, d.file_name, d.created_at, d.updated_at
                HAVING COUNT(r.rating) >= 3
                ORDER BY avg_rating DESC, rating_count DESC
                LIMIT $1
            `;
            const result = await pool.query(query, [limit]);
            return result.rows;
        } catch (error) {
            logger.error('Error getting top rated movies:', error);
            return [];
        }
    }

    async getUserRatingHistory(userId, limit = 20, offset = 0) {
        try {
            const query = `
                SELECT r.*, d.file_name, d.code
                FROM ratings r
                JOIN data d ON r.movie_code = d.code
                WHERE r.user_id = $1
                ORDER BY r.created_at DESC
                LIMIT $2 OFFSET $3
            `;
            const result = await pool.query(query, [userId, limit, offset]);
            return result.rows;
        } catch (error) {
            logger.error('Error getting user rating history:', error);
            return [];
        }
    }

    async deleteRating(userId, movieCode) {
        try {
            const query = `
                DELETE FROM ratings 
                WHERE user_id = $1 AND movie_code = $2
                RETURNING *
            `;
            const result = await pool.query(query, [userId, movieCode]);
            return result.rowCount > 0;
        } catch (error) {
            logger.error('Error deleting rating:', error);
            throw error;
        }
    }

    async getTotalRatingsCount() {
        try {
            const query = `SELECT COUNT(*) as count FROM ratings`;
            const result = await pool.query(query);
            return parseInt(result.rows[0].count, 10);
        } catch (error) {
            logger.error('Error getting total ratings count:', error);
            return 0;
        }
    }

    async getRecentRatings(limit = 10) {
        try {
            const query = `
                SELECT r.*, d.file_name, u.first_name
                FROM ratings r
                JOIN data d ON r.movie_code = d.code
                LEFT JOIN users u ON r.user_id = u.user_id
                ORDER BY r.created_at DESC
                LIMIT $1
            `;
            const result = await pool.query(query, [limit]);
            return result.rows;
        } catch (error) {
            logger.error('Error getting recent ratings:', error);
            return [];
        }
    }
}

export default new RatingService();
