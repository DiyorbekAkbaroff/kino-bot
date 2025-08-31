import pool from "../config/db.js";
import logger from "../utils/logger.js";

class UserManagementService {
    // Get user details with statistics
    async getUserDetails(userId) {
        try {
            const queries = {
                user: "SELECT * FROM users WHERE user_id = $1",
                favorites: "SELECT COUNT(*) as count FROM favorites WHERE user_id = $1",
                ratings: "SELECT COUNT(*) as count, AVG(rating)::NUMERIC(3,2) as avg_rating FROM ratings WHERE user_id = $1",
                activity: `
                    SELECT COUNT(*) as total_activity,
                           COUNT(CASE WHEN created_at >= CURRENT_DATE THEN 1 END) as today_activity,
                           COUNT(CASE WHEN created_at >= CURRENT_DATE - INTERVAL '7 days' THEN 1 END) as week_activity
                    FROM user_activity WHERE user_id = $1
                `,
                lastActivity: "SELECT * FROM user_activity WHERE user_id = $1 ORDER BY created_at DESC LIMIT 5",
                blockStatus: "SELECT reason, blocked_at, blocked_by FROM blocked_users WHERE user_id = $1 AND is_active = true",
                vipStatus: "SELECT vip_level, granted_at, expires_at, granted_by FROM vip_users WHERE user_id = $1 AND is_active = true AND (expires_at IS NULL OR expires_at > CURRENT_TIMESTAMP)"
            };

            const results = {};
            for (const [key, query] of Object.entries(queries)) {
                const { rows } = await pool.query(query, [userId]);
                results[key] = ['lastActivity'].includes(key) ? rows : rows[0];
            }

            return results;
        } catch (error) {
            logger.error('Error getting user details:', error);
            return null;
        }
    }

    // Get active users (users who interacted in last N days)
    async getActiveUsers(days = 7, limit = 50) {
        try {
            const query = `
                SELECT u.*, 
                       COUNT(ua.id) as activity_count,
                       MAX(ua.created_at) as last_activity
                FROM users u
                JOIN user_activity ua ON u.user_id = ua.user_id
                WHERE ua.created_at >= CURRENT_DATE - INTERVAL '${days} days'
                GROUP BY u.user_id, u.first_name, u.last_name, u.username, u.created_at
                ORDER BY activity_count DESC, last_activity DESC
                LIMIT $1
            `;
            const { rows } = await pool.query(query, [limit]);
            return rows;
        } catch (error) {
            logger.error('Error getting active users:', error);
            return [];
        }
    }

    // Get inactive users (users who haven't interacted in last N days)
    async getInactiveUsers(days = 30, limit = 50) {
        try {
            const query = `
                SELECT u.*, 
                       COALESCE(MAX(ua.created_at), u.created_at) as last_seen
                FROM users u
                LEFT JOIN user_activity ua ON u.user_id = ua.user_id
                GROUP BY u.user_id, u.first_name, u.last_name, u.username, u.created_at
                HAVING COALESCE(MAX(ua.created_at), u.created_at) < CURRENT_DATE - INTERVAL '${days} days'
                ORDER BY last_seen ASC
                LIMIT $1
            `;
            const { rows } = await pool.query(query, [limit]);
            return rows;
        } catch (error) {
            logger.error('Error getting inactive users:', error);
            return [];
        }
    }

    // Get new users (registered in last N days)
    async getNewUsers(days = 7, limit = 50) {
        try {
            const query = `
                SELECT u.*,
                       COUNT(ua.id) as activity_count
                FROM users u
                LEFT JOIN user_activity ua ON u.user_id = ua.user_id
                WHERE u.created_at >= CURRENT_DATE - INTERVAL '${days} days'
                GROUP BY u.user_id, u.first_name, u.last_name, u.username, u.created_at
                ORDER BY u.created_at DESC
                LIMIT $1
            `;
            const { rows } = await pool.query(query, [limit]);
            return rows;
        } catch (error) {
            logger.error('Error getting new users:', error);
            return [];
        }
    }

    // Get top users by activity
    async getTopUsers(limit = 20) {
        try {
            const query = `
                SELECT u.*,
                       COUNT(ua.id) as total_activity,
                       COUNT(f.id) as favorites_count,
                       COUNT(r.id) as ratings_count,
                       AVG(r.rating)::NUMERIC(3,2) as avg_rating_given
                FROM users u
                LEFT JOIN user_activity ua ON u.user_id = ua.user_id
                LEFT JOIN favorites f ON u.user_id = f.user_id
                LEFT JOIN ratings r ON u.user_id = r.user_id
                GROUP BY u.user_id, u.first_name, u.last_name, u.username, u.created_at
                ORDER BY total_activity DESC, favorites_count DESC
                LIMIT $1
            `;
            const { rows } = await pool.query(query, [limit]);
            return rows;
        } catch (error) {
            logger.error('Error getting top users:', error);
            return [];
        }
    }

    // Search users by name or username
    async searchUsers(searchTerm, limit = 20) {
        try {
            const query = `
                SELECT u.*,
                       COUNT(ua.id) as activity_count,
                       MAX(ua.created_at) as last_activity,
                       (SELECT COUNT(*) FROM blocked_users WHERE user_id = u.user_id AND is_active = true) as is_blocked,
                       (SELECT vip_level FROM vip_users WHERE user_id = u.user_id AND is_active = true AND (expires_at IS NULL OR expires_at > CURRENT_TIMESTAMP) LIMIT 1) as vip_level
                FROM users u
                LEFT JOIN user_activity ua ON u.user_id = ua.user_id
                WHERE u.first_name ILIKE $1 
                   OR u.last_name ILIKE $1 
                   OR u.username ILIKE $1
                   OR u.user_id::text = $2
                GROUP BY u.user_id, u.first_name, u.last_name, u.username, u.created_at
                ORDER BY activity_count DESC
                LIMIT $3
            `;
            const { rows } = await pool.query(query, [`%${searchTerm}%`, searchTerm, limit]);
            return rows;
        } catch (error) {
            logger.error('Error searching users:', error);
            return [];
        }
    }

    // Get user statistics summary
    async getUserStatsSummary() {
        try {
            const query = `
                SELECT 
                    COUNT(*) as total_users,
                    COUNT(CASE WHEN created_at >= CURRENT_DATE THEN 1 END) as new_today,
                    COUNT(CASE WHEN created_at >= CURRENT_DATE - INTERVAL '7 days' THEN 1 END) as new_this_week,
                    COUNT(CASE WHEN created_at >= CURRENT_DATE - INTERVAL '30 days' THEN 1 END) as new_this_month,
                    (SELECT COUNT(DISTINCT user_id) FROM user_activity WHERE created_at >= CURRENT_DATE) as active_today,
                    (SELECT COUNT(DISTINCT user_id) FROM user_activity WHERE created_at >= CURRENT_DATE - INTERVAL '7 days') as active_this_week,
                    (SELECT COUNT(DISTINCT user_id) FROM user_activity WHERE created_at >= CURRENT_DATE - INTERVAL '30 days') as active_this_month,
                    (SELECT COUNT(*) FROM blocked_users WHERE is_active = true) as blocked_users,
                    (SELECT COUNT(*) FROM vip_users WHERE is_active = true AND (expires_at IS NULL OR expires_at > CURRENT_TIMESTAMP)) as vip_users
                FROM users
            `;
            const { rows } = await pool.query(query);
            return rows[0];
        } catch (error) {
            logger.error('Error getting user stats summary:', error);
            return {};
        }
    }

    // Block user functionality
    async blockUser(userId, adminId, reason = '') {
        try {
            // Check if user exists
            const userCheck = await pool.query('SELECT user_id FROM users WHERE user_id = $1', [userId]);
            if (userCheck.rows.length === 0) {
                return { success: false, message: 'Foydalanuvchi topilmadi' };
            }

            // Check if already blocked
            const blockCheck = await pool.query(
                'SELECT id FROM blocked_users WHERE user_id = $1 AND is_active = true',
                [userId]
            );
            if (blockCheck.rows.length > 0) {
                return { success: false, message: 'Foydalanuvchi allaqachon bloklangan' };
            }

            // Block user
            await pool.query(
                'INSERT INTO blocked_users (user_id, blocked_by, reason) VALUES ($1, $2, $3)',
                [userId, adminId, reason]
            );

            // Log admin action
            await this.logAdminAction(adminId, 'block_user', userId, null, { reason });
            
            logger.info(`User ${userId} blocked by admin ${adminId}. Reason: ${reason}`);
            return { success: true, message: 'Foydalanuvchi muvaffaqiyatli bloklandi' };
        } catch (error) {
            logger.error('Error blocking user:', error);
            return { success: false, message: 'Bloklashda xatolik yuz berdi' };
        }
    }

    async unblockUser(userId, adminId) {
        try {
            // Check if user is blocked
            const blockCheck = await pool.query(
                'SELECT id FROM blocked_users WHERE user_id = $1 AND is_active = true',
                [userId]
            );
            if (blockCheck.rows.length === 0) {
                return { success: false, message: 'Foydalanuvchi bloklanmagan' };
            }

            // Unblock user
            await pool.query(
                'UPDATE blocked_users SET is_active = false, unblocked_at = CURRENT_TIMESTAMP WHERE user_id = $1 AND is_active = true',
                [userId]
            );

            // Log admin action
            await this.logAdminAction(adminId, 'unblock_user', userId);
            
            logger.info(`User ${userId} unblocked by admin ${adminId}`);
            return { success: true, message: 'Foydalanuvchi blokdan chiqarildi' };
        } catch (error) {
            logger.error('Error unblocking user:', error);
            return { success: false, message: 'Blokdan chiqarishda xatolik yuz berdi' };
        }
    }

    // Check if user is blocked
    async isUserBlocked(userId) {
        try {
            const { rows } = await pool.query(
                'SELECT id FROM blocked_users WHERE user_id = $1 AND is_active = true',
                [userId]
            );
            return rows.length > 0;
        } catch (error) {
            logger.error('Error checking if user is blocked:', error);
            return false;
        }
    }

    // VIP user functionality
    async setVipStatus(userId, adminId, isVip = true, level = 1, expiresInDays = null) {
        try {
            // Check if user exists
            const userCheck = await pool.query('SELECT user_id FROM users WHERE user_id = $1', [userId]);
            if (userCheck.rows.length === 0) {
                return { success: false, message: 'Foydalanuvchi topilmadi' };
            }

            if (isVip) {
                // Check if already VIP
                const vipCheck = await pool.query(
                    'SELECT id FROM vip_users WHERE user_id = $1 AND is_active = true',
                    [userId]
                );
                
                if (vipCheck.rows.length > 0) {
                    // Update existing VIP
                    const expiresAt = expiresInDays ? 
                        `CURRENT_TIMESTAMP + INTERVAL '${expiresInDays} days'` : 'NULL';
                    
                    await pool.query(
                        `UPDATE vip_users SET vip_level = $1, expires_at = ${expiresAt}, granted_by = $2, granted_at = CURRENT_TIMESTAMP WHERE user_id = $3 AND is_active = true`,
                        [level, adminId, userId]
                    );
                } else {
                    // Grant new VIP
                    const expiresAt = expiresInDays ? 
                        `CURRENT_TIMESTAMP + INTERVAL '${expiresInDays} days'` : null;
                    
                    await pool.query(
                        'INSERT INTO vip_users (user_id, granted_by, vip_level, expires_at) VALUES ($1, $2, $3, $4)',
                        [userId, adminId, level, expiresAt]
                    );
                }
                
                await this.logAdminAction(adminId, 'grant_vip', userId, null, { level, expiresInDays });
                return { success: true, message: `VIP ${level} status berildi` };
            } else {
                // Remove VIP status
                await pool.query(
                    'UPDATE vip_users SET is_active = false WHERE user_id = $1 AND is_active = true',
                    [userId]
                );
                
                await this.logAdminAction(adminId, 'remove_vip', userId);
                return { success: true, message: 'VIP status olib tashlandi' };
            }
        } catch (error) {
            logger.error('Error setting VIP status:', error);
            return { success: false, message: 'VIP status o\'zgartirishda xatolik' };
        }
    }

    // Check if user is VIP
    async isUserVip(userId) {
        try {
            const { rows } = await pool.query(
                'SELECT vip_level, expires_at FROM vip_users WHERE user_id = $1 AND is_active = true AND (expires_at IS NULL OR expires_at > CURRENT_TIMESTAMP)',
                [userId]
            );
            return rows.length > 0 ? rows[0] : null;
        } catch (error) {
            logger.error('Error checking VIP status:', error);
            return null;
        }
    }

    // Log admin actions
    async logAdminAction(adminId, actionType, targetUserId = null, targetMovieCode = null, details = {}) {
        try {
            await pool.query(
                'INSERT INTO admin_actions (admin_id, action_type, target_user_id, target_movie_code, details) VALUES ($1, $2, $3, $4, $5)',
                [adminId, actionType, targetUserId, targetMovieCode, JSON.stringify(details)]
            );
        } catch (error) {
            logger.error('Error logging admin action:', error);
        }
    }

    // Get admin actions log
    async getAdminActions(limit = 50, adminId = null) {
        try {
            let query = `
                SELECT aa.*, u1.first_name as admin_name, u2.first_name as target_name
                FROM admin_actions aa
                LEFT JOIN users u1 ON aa.admin_id = u1.user_id
                LEFT JOIN users u2 ON aa.target_user_id = u2.user_id
            `;
            const params = [limit];
            
            if (adminId) {
                query += ' WHERE aa.admin_id = $2';
                params.push(adminId);
            }
            
            query += ' ORDER BY aa.created_at DESC LIMIT $1';
            
            const { rows } = await pool.query(query, params);
            return rows;
        } catch (error) {
            logger.error('Error getting admin actions:', error);
            return [];
        }
    }

    // Get user engagement metrics
    async getUserEngagementMetrics(userId) {
        try {
            const query = `
                SELECT 
                    COUNT(DISTINCT CASE WHEN ua.action = 'view_movie' THEN ua.movie_code END) as movies_watched,
                    COUNT(DISTINCT CASE WHEN ua.action = 'search_movie' THEN ua.id END) as searches_made,
                    COUNT(DISTINCT f.movie_code) as favorites_count,
                    COUNT(DISTINCT r.movie_code) as ratings_given,
                    AVG(r.rating)::NUMERIC(3,2) as avg_rating_given,
                    COUNT(ua.id) as total_interactions,
                    DATE_PART('day', NOW() - u.created_at) as days_since_joined,
                    (SELECT COUNT(*) FROM blocked_users WHERE user_id = $1 AND is_active = true) as is_blocked,
                    (SELECT vip_level FROM vip_users WHERE user_id = $1 AND is_active = true AND (expires_at IS NULL OR expires_at > CURRENT_TIMESTAMP) LIMIT 1) as vip_level
                FROM users u
                LEFT JOIN user_activity ua ON u.user_id = ua.user_id
                LEFT JOIN favorites f ON u.user_id = f.user_id
                LEFT JOIN ratings r ON u.user_id = r.user_id
                WHERE u.user_id = $1
                GROUP BY u.user_id, u.created_at
            `;
            const { rows } = await pool.query(query, [userId]);
            return rows[0] || {};
        } catch (error) {
            logger.error('Error getting user engagement metrics:', error);
            return {};
        }
    }

    // Get blocked users list
    async getBlockedUsers(limit = 50) {
        try {
            const query = `
                SELECT u.*, bu.reason, bu.blocked_at, bu.blocked_by,
                       admin.first_name as blocked_by_name
                FROM blocked_users bu
                JOIN users u ON bu.user_id = u.user_id
                LEFT JOIN users admin ON bu.blocked_by = admin.user_id
                WHERE bu.is_active = true
                ORDER BY bu.blocked_at DESC
                LIMIT $1
            `;
            const { rows } = await pool.query(query, [limit]);
            return rows;
        } catch (error) {
            logger.error('Error getting blocked users:', error);
            return [];
        }
    }

    // Get VIP users list
    async getVipUsers(limit = 50) {
        try {
            const query = `
                SELECT u.*, vu.vip_level, vu.granted_at, vu.expires_at, vu.granted_by,
                       admin.first_name as granted_by_name
                FROM vip_users vu
                JOIN users u ON vu.user_id = u.user_id
                LEFT JOIN users admin ON vu.granted_by = admin.user_id
                WHERE vu.is_active = true AND (vu.expires_at IS NULL OR vu.expires_at > CURRENT_TIMESTAMP)
                ORDER BY vu.vip_level DESC, vu.granted_at DESC
                LIMIT $1
            `;
            const { rows } = await pool.query(query, [limit]);
            return rows;
        } catch (error) {
            logger.error('Error getting VIP users:', error);
            return [];
        }
    }

    // Send message to user (for admin messaging)
    async sendMessageToUser(userId, message, adminId) {
        try {
            // This would integrate with the bot instance
            await this.logAdminAction(adminId, 'send_message', userId, null, { message });
            return { success: true, message: 'Xabar yuborildi' };
        } catch (error) {
            logger.error('Error sending message to user:', error);
            return { success: false, message: 'Xabar yuborishda xatolik' };
        }
    }

    // Broadcast message to users
    async broadcastMessage(message, adminId, userType = 'all') {
        try {
            let userQuery = 'SELECT user_id FROM users';
            const params = [];
            
            switch (userType) {
                case 'active':
                    userQuery += ' WHERE user_id IN (SELECT DISTINCT user_id FROM user_activity WHERE created_at >= CURRENT_DATE - INTERVAL \'7 days\')';
                    break;
                case 'vip':
                    userQuery += ' WHERE user_id IN (SELECT user_id FROM vip_users WHERE is_active = true AND (expires_at IS NULL OR expires_at > CURRENT_TIMESTAMP))';
                    break;
                case 'new':
                    userQuery += ' WHERE created_at >= CURRENT_DATE - INTERVAL \'7 days\'';
                    break;
            }
            
            const { rows } = await pool.query(userQuery, params);
            
            await this.logAdminAction(adminId, 'broadcast_message', null, null, { 
                message, 
                userType, 
                recipientCount: rows.length 
            });
            
            return { 
                success: true, 
                message: `${rows.length} ta foydalanuvchiga xabar yuborildi`,
                recipientCount: rows.length,
                recipients: rows.map(r => r.user_id)
            };
        } catch (error) {
            logger.error('Error broadcasting message:', error);
            return { success: false, message: 'Xabar yuborishda xatolik' };
        }
    }
}

export default new UserManagementService();
