import pool from "../config/db.js";
import logger from "../utils/logger.js";

class FavoriteService {
    async addFavorite(userId, movieCode) {
        try {
            const query = `
                INSERT INTO favorites (user_id, movie_code, created_at)
                VALUES ($1, $2, NOW())
                ON CONFLICT (user_id, movie_code) DO NOTHING
                RETURNING *
            `;
            const result = await pool.query(query, [userId, movieCode]);
            return result.rows[0];
        } catch (error) {
            logger.error('Error adding favorite:', error);
            throw error;
        }
    }

    async removeFavorite(userId, movieCode) {
        try {
            const query = `
                DELETE FROM favorites 
                WHERE user_id = $1 AND movie_code = $2
                RETURNING *
            `;
            const result = await pool.query(query, [userId, movieCode]);
            return result.rowCount > 0;
        } catch (error) {
            logger.error('Error removing favorite:', error);
            throw error;
        }
    }

    async isFavorite(userId, movieCode) {
        try {
            const query = `
                SELECT 1 FROM favorites 
                WHERE user_id = $1 AND movie_code = $2
                LIMIT 1
            `;
            const result = await pool.query(query, [userId, movieCode]);
            return result.rows.length > 0;
        } catch (error) {
            logger.error('Error checking favorite:', error);
            return false;
        }
    }

    async getUserFavorites(userId, limit = 20, offset = 0) {
        try {
            const query = `
                SELECT d.*, f.created_at as favorited_at
                FROM favorites f
                JOIN data d ON f.movie_code = d.code
                WHERE f.user_id = $1
                ORDER BY f.created_at DESC
                LIMIT $2 OFFSET $3
            `;
            const result = await pool.query(query, [userId, limit, offset]);
            return result.rows;
        } catch (error) {
            logger.error('Error getting user favorites:', error);
            return [];
        }
    }

    async getFavoriteCount(movieCode) {
        try {
            const query = `
                SELECT COUNT(*) as count
                FROM favorites
                WHERE movie_code = $1
            `;
            const result = await pool.query(query, [movieCode]);
            return parseInt(result.rows[0].count, 10);
        } catch (error) {
            logger.error('Error getting favorite count:', error);
            return 0;
        }
    }

    async getMostFavorited(limit = 10) {
        try {
            const query = `
                SELECT d.*, COUNT(f.movie_code) as favorite_count
                FROM data d
                LEFT JOIN favorites f ON d.code = f.movie_code
                GROUP BY d.id, d.code, d.file_id, d.file_name, d.created_at, d.updated_at
                ORDER BY favorite_count DESC, d.created_at DESC
                LIMIT $1
            `;
            const result = await pool.query(query, [limit]);
            return result.rows;
        } catch (error) {
            logger.error('Error getting most favorited movies:', error);
            return [];
        }
    }

    async getUserFavoriteStats(userId) {
        try {
            const query = `
                SELECT 
                    COUNT(*) as total_favorites,
                    COUNT(CASE WHEN f.created_at >= NOW() - INTERVAL '7 days' THEN 1 END) as week_favorites,
                    COUNT(CASE WHEN f.created_at >= NOW() - INTERVAL '30 days' THEN 1 END) as month_favorites
                FROM favorites f
                WHERE f.user_id = $1
            `;
            const result = await pool.query(query, [userId]);
            return result.rows[0];
        } catch (error) {
            logger.error('Error getting user favorite stats:', error);
            return { total_favorites: 0, week_favorites: 0, month_favorites: 0 };
        }
    }
}

export default new FavoriteService();
