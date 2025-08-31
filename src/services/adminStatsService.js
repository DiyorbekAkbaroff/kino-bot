import pool from "../config/db.js";
import logger from "../utils/logger.js";

class AdminStatsService {
    // Umumiy statistika
    async getGeneralStats() {
        try {
            const queries = {
                totalUsers: "SELECT COUNT(*) as count FROM users",
                totalMovies: "SELECT COUNT(*) as count FROM data",
                totalRatings: "SELECT COUNT(*) as count FROM ratings",
                totalFavorites: "SELECT COUNT(*) as count FROM favorites",
                totalViews: "SELECT SUM(COALESCE(views, 0)) as total FROM data",
                avgRating: "SELECT AVG(rating)::NUMERIC(3,2) as avg FROM ratings"
            };

            const results = {};
            for (const [key, query] of Object.entries(queries)) {
                const { rows } = await pool.query(query);
                results[key] = rows[0][Object.keys(rows[0])[0]] || 0;
            }

            return results;
        } catch (error) {
            logger.error('Error getting general stats:', error);
            return {};
        }
    }

    // Aktiv/nofaol foydalanuvchilar
    async getUserActivityStats() {
        try {
            const queries = {
                activeToday: `
                    SELECT COUNT(DISTINCT user_id) as count 
                    FROM user_activity 
                    WHERE created_at >= CURRENT_DATE
                `,
                activeThisWeek: `
                    SELECT COUNT(DISTINCT user_id) as count 
                    FROM user_activity 
                    WHERE created_at >= CURRENT_DATE - INTERVAL '7 days'
                `,
                activeThisMonth: `
                    SELECT COUNT(DISTINCT user_id) as count 
                    FROM user_activity 
                    WHERE created_at >= CURRENT_DATE - INTERVAL '30 days'
                `,
                newUsersToday: `
                    SELECT COUNT(*) as count 
                    FROM users 
                    WHERE created_at >= CURRENT_DATE
                `,
                newUsersThisWeek: `
                    SELECT COUNT(*) as count 
                    FROM users 
                    WHERE created_at >= CURRENT_DATE - INTERVAL '7 days'
                `
            };

            const results = {};
            for (const [key, query] of Object.entries(queries)) {
                const { rows } = await pool.query(query);
                results[key] = parseInt(rows[0].count) || 0;
            }

            return results;
        } catch (error) {
            logger.error('Error getting user activity stats:', error);
            return {};
        }
    }

    // Eng ko'p qidirilgan kinolar
    async getMostSearchedMovies(limit = 10) {
        try {
            const query = `
                SELECT d.*, COUNT(ua.id) as search_count
                FROM data d
                LEFT JOIN user_activity ua ON d.code = ua.movie_code 
                    AND ua.action IN ('search_movie', 'view_movie')
                GROUP BY d.id, d.code, d.file_name, d.views, d.created_at
                ORDER BY search_count DESC, d.views DESC
                LIMIT $1
            `;
            const { rows } = await pool.query(query, [limit]);
            return rows;
        } catch (error) {
            logger.error('Error getting most searched movies:', error);
            return [];
        }
    }

    // Eng mashhur kinolar (ko'rishlar bo'yicha)
    async getMostViewedMovies(limit = 10) {
        try {
            const query = `
                SELECT d.*, 
                       AVG(r.rating)::NUMERIC(3,2) as avg_rating,
                       COUNT(f.id) as favorite_count
                FROM data d
                LEFT JOIN ratings r ON d.code = r.movie_code
                LEFT JOIN favorites f ON d.code = f.movie_code
                GROUP BY d.id, d.code, d.file_name, d.views, d.created_at
                ORDER BY d.views DESC NULLS LAST
                LIMIT $1
            `;
            const { rows } = await pool.query(query, [limit]);
            return rows;
        } catch (error) {
            logger.error('Error getting most viewed movies:', error);
            return [];
        }
    }

    // Eng yuqori reytingli kinolar
    async getTopRatedMovies(limit = 10) {
        try {
            const query = `
                SELECT d.*, 
                       AVG(r.rating)::NUMERIC(3,2) as avg_rating,
                       COUNT(r.rating) as rating_count,
                       COUNT(f.id) as favorite_count
                FROM data d
                LEFT JOIN ratings r ON d.code = r.movie_code
                LEFT JOIN favorites f ON d.code = f.movie_code
                GROUP BY d.id, d.code, d.file_name, d.views, d.created_at
                HAVING COUNT(r.rating) >= 3
                ORDER BY avg_rating DESC, rating_count DESC
                LIMIT $1
            `;
            const { rows } = await pool.query(query, [limit]);
            return rows;
        } catch (error) {
            logger.error('Error getting top rated movies:', error);
            return [];
        }
    }

    // Janr bo'yicha statistika
    async getGenreStats() {
        try {
            const query = `
                SELECT 
                    COALESCE(genre, 'Noma''lum') as genre,
                    COUNT(*) as movie_count,
                    AVG(COALESCE(views, 0))::INTEGER as avg_views,
                    AVG(r.rating)::NUMERIC(3,2) as avg_rating
                FROM data d
                LEFT JOIN ratings r ON d.code = r.movie_code
                GROUP BY genre
                ORDER BY movie_count DESC
            `;
            const { rows } = await pool.query(query);
            return rows;
        } catch (error) {
            logger.error('Error getting genre stats:', error);
            return [];
        }
    }

    // Kunlik faollik statistikasi
    async getDailyActivityStats(days = 7) {
        try {
            const query = `
                SELECT 
                    DATE(created_at) as date,
                    COUNT(*) as total_activities,
                    COUNT(DISTINCT user_id) as active_users,
                    COUNT(CASE WHEN action = 'view_movie' THEN 1 END) as movie_views,
                    COUNT(CASE WHEN action = 'search_movie' THEN 1 END) as searches,
                    COUNT(CASE WHEN action = 'add_favorite' THEN 1 END) as favorites_added,
                    COUNT(CASE WHEN action = 'rate_movie' THEN 1 END) as ratings_given
                FROM user_activity
                WHERE created_at >= CURRENT_DATE - INTERVAL '${days} days'
                GROUP BY DATE(created_at)
                ORDER BY date DESC
            `;
            const { rows } = await pool.query(query);
            return rows;
        } catch (error) {
            logger.error('Error getting daily activity stats:', error);
            return [];
        }
    }

    // Foydalanuvchi xatti-harakati analizi
    async getUserBehaviorStats() {
        try {
            const queries = {
                mostActiveUsers: `
                    SELECT u.user_id, u.first_name, u.username, COUNT(ua.id) as activity_count
                    FROM users u
                    LEFT JOIN user_activity ua ON u.user_id = ua.user_id
                    GROUP BY u.user_id, u.first_name, u.username
                    ORDER BY activity_count DESC
                    LIMIT 10
                `,
                usersByFavorites: `
                    SELECT u.user_id, u.first_name, u.username, COUNT(f.id) as favorites_count
                    FROM users u
                    LEFT JOIN favorites f ON u.user_id = f.user_id
                    GROUP BY u.user_id, u.first_name, u.username
                    HAVING COUNT(f.id) > 0
                    ORDER BY favorites_count DESC
                    LIMIT 10
                `,
                usersByRatings: `
                    SELECT u.user_id, u.first_name, u.username, 
                           COUNT(r.id) as ratings_count,
                           AVG(r.rating)::NUMERIC(3,2) as avg_rating_given
                    FROM users u
                    LEFT JOIN ratings r ON u.user_id = r.user_id
                    GROUP BY u.user_id, u.first_name, u.username
                    HAVING COUNT(r.id) > 0
                    ORDER BY ratings_count DESC
                    LIMIT 10
                `
            };

            const results = {};
            for (const [key, query] of Object.entries(queries)) {
                const { rows } = await pool.query(query);
                results[key] = rows;
            }

            return results;
        } catch (error) {
            logger.error('Error getting user behavior stats:', error);
            return {};
        }
    }

    // Qidiruv statistikasi
    async getSearchStats() {
        try {
            const queries = {
                totalSearches: `
                    SELECT COUNT(*) as count 
                    FROM user_activity 
                    WHERE action LIKE '%search%'
                `,
                searchesToday: `
                    SELECT COUNT(*) as count 
                    FROM user_activity 
                    WHERE action LIKE '%search%' AND created_at >= CURRENT_DATE
                `,
                popularSearchTerms: `
                    SELECT 
                        details->>'search_term' as search_term,
                        COUNT(*) as search_count
                    FROM user_activity 
                    WHERE action = 'search_movie' 
                        AND details->>'search_term' IS NOT NULL
                    GROUP BY details->>'search_term'
                    ORDER BY search_count DESC
                    LIMIT 20
                `,
                searchSuccessRate: `
                    SELECT 
                        COUNT(CASE WHEN details->>'found' = 'true' THEN 1 END) as successful_searches,
                        COUNT(*) as total_searches,
                        (COUNT(CASE WHEN details->>'found' = 'true' THEN 1 END) * 100.0 / COUNT(*))::NUMERIC(5,2) as success_rate
                    FROM user_activity 
                    WHERE action = 'search_movie'
                `
            };

            const results = {};
            for (const [key, query] of Object.entries(queries)) {
                const { rows } = await pool.query(query);
                if (key === 'popularSearchTerms') {
                    results[key] = rows;
                } else {
                    results[key] = rows[0];
                }
            }

            return results;
        } catch (error) {
            logger.error('Error getting search stats:', error);
            return {};
        }
    }

    // Server holati
    async getServerStatus() {
        try {
            const dbStatus = await this.getDatabaseStatus();
            const memoryUsage = process.memoryUsage();
            const uptime = process.uptime();

            return {
                database: dbStatus,
                memory: {
                    used: Math.round(memoryUsage.heapUsed / 1024 / 1024) + ' MB',
                    total: Math.round(memoryUsage.heapTotal / 1024 / 1024) + ' MB',
                    external: Math.round(memoryUsage.external / 1024 / 1024) + ' MB'
                },
                uptime: {
                    seconds: Math.floor(uptime),
                    formatted: this.formatUptime(uptime)
                },
                nodeVersion: process.version,
                platform: process.platform
            };
        } catch (error) {
            logger.error('Error getting server status:', error);
            return {};
        }
    }

    // Ma'lumotlar bazasi holati
    async getDatabaseStatus() {
        try {
            const connectionQuery = `
                SELECT count(*) as active_connections 
                FROM pg_stat_activity 
                WHERE state = 'active'
            `;
            
            const sizeQuery = `
                SELECT pg_size_pretty(pg_database_size(current_database())) as size
            `;
            
            const tableStatsQuery = `
                SELECT 
                    schemaname,
                    relname as tablename,
                    n_tup_ins as inserts,
                    n_tup_upd as updates,
                    n_tup_del as deletes
                FROM pg_stat_user_tables 
                ORDER BY n_tup_ins DESC
                LIMIT 10
            `;
            
            const [connections, dbSize, tableStats] = await Promise.all([
                pool.query(connectionQuery),
                pool.query(sizeQuery),
                pool.query(tableStatsQuery)
            ]);
            
            const results = {
                connections: connections.rows[0],
                dbSize: dbSize.rows[0],
                tableStats: tableStats.rows
            };
            
            return results;
        } catch (error) {
            logger.error('Error getting database status:', error);
            return {};
        }
    }

    // Vaqtni formatlash
    formatUptime(seconds) {
        const days = Math.floor(seconds / 86400);
        const hours = Math.floor((seconds % 86400) / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        const secs = Math.floor(seconds % 60);

        return `${days}d ${hours}h ${minutes}m ${secs}s`;
    }

    // Haftalik hisobot
    async getWeeklyReport() {
        try {
            const generalStats = await this.getGeneralStats();
            const userActivity = await this.getUserActivityStats();
            const dailyActivity = await this.getDailyActivityStats(7);
            const topMovies = await this.getMostViewedMovies(5);
            const searchStats = await this.getSearchStats();

            return {
                period: 'Haftalik hisobot',
                generated_at: new Date().toISOString(),
                general: generalStats,
                users: userActivity,
                daily_activity: dailyActivity,
                top_movies: topMovies,
                search: searchStats
            };
        } catch (error) {
            logger.error('Error generating weekly report:', error);
            return {};
        }
    }
}

export default new AdminStatsService();
