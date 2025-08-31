import pool from "../config/db.js";
import logger from "./logger.js";

class ActivityLogger {
    async logActivity(userId, action, movieCode = null, details = null) {
        try {
            const query = `
                INSERT INTO user_activity (user_id, action, movie_code, details, created_at)
                VALUES ($1, $2, $3, $4, NOW())
            `;
            await pool.query(query, [userId, action, movieCode, JSON.stringify(details)]);
        } catch (error) {
            logger.error('Error logging activity:', error);
        }
    }

    async getRecentActivity(limit = 50) {
        try {
            const query = `
                SELECT ua.*, u.first_name, d.file_name
                FROM user_activity ua
                LEFT JOIN users u ON ua.user_id = u.user_id
                LEFT JOIN data d ON ua.movie_code = d.code
                ORDER BY ua.created_at DESC
                LIMIT $1
            `;
            const result = await pool.query(query, [limit]);
            return result.rows;
        } catch (error) {
            logger.error('Error getting recent activity:', error);
            return [];
        }
    }

    async getUserActivity(userId, limit = 20) {
        try {
            const query = `
                SELECT ua.*, d.file_name
                FROM user_activity ua
                LEFT JOIN data d ON ua.movie_code = d.code
                WHERE ua.user_id = $1
                ORDER BY ua.created_at DESC
                LIMIT $2
            `;
            const result = await pool.query(query, [userId, limit]);
            return result.rows;
        } catch (error) {
            logger.error('Error getting user activity:', error);
            return [];
        }
    }

    async getActivityStats(days = 7) {
        try {
            const query = `
                SELECT 
                    action,
                    COUNT(*) as count,
                    DATE(created_at) as date
                FROM user_activity
                WHERE created_at >= NOW() - INTERVAL '${days} days'
                GROUP BY action, DATE(created_at)
                ORDER BY date DESC, count DESC
            `;
            const result = await pool.query(query);
            return result.rows;
        } catch (error) {
            logger.error('Error getting activity stats:', error);
            return [];
        }
    }
}

export default new ActivityLogger();
