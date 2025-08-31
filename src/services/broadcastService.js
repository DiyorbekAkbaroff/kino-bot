import pool from "../config/db.js";
import logger from "../utils/logger.js";
import userManagementService from "./userManagementService.js";

class BroadcastService {
    // Send broadcast message with proper error handling and rate limiting
    async sendBroadcastMessage(bot, message, adminId, userType = 'all') {
        try {
            // Get recipients based on user type
            const recipients = await this.getRecipients(userType);
            
            if (recipients.length === 0) {
                return { 
                    success: false, 
                    message: 'Xabar yuborish uchun foydalanuvchilar topilmadi' 
                };
            }

            let successCount = 0;
            let failedCount = 0;
            const failedUsers = [];

            // Send messages with rate limiting (avoid Telegram limits)
            for (let i = 0; i < recipients.length; i++) {
                const user = recipients[i];
                
                try {
                    await bot.sendMessage(user.user_id, `📢 ${message}`, {
                        parse_mode: 'Markdown'
                    });
                    successCount++;
                    
                    // Rate limiting: 20 messages per second max (safer)
                    if (i % 20 === 0 && i > 0) {
                        await this.sleep(1000);
                    }
                    
                    // Small delay between each message
                    await this.sleep(50);
                } catch (error) {
                    failedCount++;
                    failedUsers.push({
                        user_id: user.user_id,
                        error: error.message
                    });
                    
                    // Handle specific Telegram errors
                    if (error.response && error.response.error_code === 403) {
                        // User blocked the bot - mark as inactive
                        await this.markUserInactive(user.user_id);
                        logger.info(`User ${user.user_id} blocked the bot`);
                    } else if (error.response && error.response.error_code === 429) {
                        // Rate limit hit - wait longer
                        logger.warn('Rate limit hit, waiting 2 seconds...');
                        await this.sleep(2000);
                    }
                    
                    logger.warn(`Failed to send message to user ${user.user_id}:`, error.message);
                }
            }

            // Log broadcast action
            await userManagementService.logAdminAction(adminId, 'broadcast_message', null, null, {
                message: message.substring(0, 100), // Truncate for storage
                userType,
                totalRecipients: recipients.length,
                successCount,
                failedCount
            });

            // Log failed users for debugging
            if (failedUsers.length > 0) {
                logger.info(`Broadcast failed users:`, failedUsers.slice(0, 10)); // Log first 10
            }

            return {
                success: true,
                message: `✅ Xabar yuborildi!\n\n📊 **Natijalar:**\n• Muvaffaqiyatli: ${successCount}\n• Xatolik: ${failedCount}\n• Jami: ${recipients.length}`,
                successCount,
                failedCount,
                totalRecipients: recipients.length
            };

        } catch (error) {
            logger.error('Broadcast service error:', error);
            return { 
                success: false, 
                message: 'Xabar yuborishda tizim xatoligi yuz berdi' 
            };
        }
    }

    // Send targeted message to specific user
    async sendTargetedMessage(bot, userId, message, adminId) {
        try {
            await bot.sendMessage(userId, `💬 ${message}`, {
                parse_mode: 'Markdown'
            });

            // Log targeted message
            await userManagementService.logAdminAction(adminId, 'targeted_message', userId, null, {
                message: message.substring(0, 100)
            });

            return {
                success: true,
                message: `✅ Xabar foydalanuvchiga yuborildi`
            };
        } catch (error) {
            logger.error('Targeted message error:', error);
            
            if (error.response && error.response.error_code === 403) {
                return {
                    success: false,
                    message: '❌ Foydalanuvchi botni bloklagan'
                };
            }
            
            return {
                success: false,
                message: '❌ Xabar yuborishda xatolik'
            };
        }
    }

    // Get recipients based on user type
    async getRecipients(userType) {
        try {
            let query;
            let params = [];

            switch (userType) {
                case 'all':
                    query = `
                        SELECT u.user_id, u.first_name, u.created_at
                        FROM users u 
                        LEFT JOIN blocked_users b ON u.user_id = b.user_id AND b.is_active = true
                        WHERE b.user_id IS NULL
                        ORDER BY u.created_at DESC
                    `;
                    break;

                case 'active':
                    query = `
                        SELECT u.user_id, u.first_name, u.last_activity
                        FROM users u 
                        LEFT JOIN blocked_users b ON u.user_id = b.user_id AND b.is_active = true
                        WHERE b.user_id IS NULL 
                        AND u.user_id IN (
                            SELECT DISTINCT user_id 
                            FROM user_activity 
                            WHERE created_at >= CURRENT_DATE - INTERVAL '7 days'
                        )
                        ORDER BY u.last_activity DESC NULLS LAST
                    `;
                    break;

                case 'vip':
                    query = `
                        SELECT u.user_id, u.first_name, v.vip_level, u.created_at
                        FROM users u 
                        INNER JOIN vip_users v ON u.user_id = v.user_id
                        LEFT JOIN blocked_users b ON u.user_id = b.user_id AND b.is_active = true
                        WHERE b.user_id IS NULL 
                        AND v.is_active = true 
                        AND (v.expires_at IS NULL OR v.expires_at > CURRENT_TIMESTAMP)
                        ORDER BY v.vip_level DESC, u.created_at DESC
                    `;
                    break;

                case 'new':
                    query = `
                        SELECT u.user_id, u.first_name, u.created_at
                        FROM users u 
                        LEFT JOIN blocked_users b ON u.user_id = b.user_id AND b.is_active = true
                        WHERE b.user_id IS NULL 
                        AND u.created_at >= CURRENT_DATE - INTERVAL '7 days'
                        ORDER BY u.created_at DESC
                    `;
                    break;

                case 'inactive':
                    query = `
                        SELECT u.user_id, u.first_name, u.last_activity
                        FROM users u 
                        LEFT JOIN blocked_users b ON u.user_id = b.user_id AND b.is_active = true
                        WHERE b.user_id IS NULL 
                        AND u.user_id NOT IN (
                            SELECT DISTINCT user_id 
                            FROM user_activity 
                            WHERE created_at >= CURRENT_DATE - INTERVAL '30 days'
                        )
                        ORDER BY u.last_activity ASC NULLS LAST
                    `;
                    break;

                default:
                    throw new Error(`Unknown user type: ${userType}`);
            }

            const { rows } = await pool.query(query, params);
            return rows;

        } catch (error) {
            logger.error('Error getting recipients:', error);
            return [];
        }
    }

    // Mark user as inactive when they block the bot
    async markUserInactive(userId) {
        try {
            await pool.query(
                'UPDATE users SET is_active = false, last_activity = CURRENT_TIMESTAMP WHERE user_id = $1',
                [userId]
            );
        } catch (error) {
            logger.error('Error marking user inactive:', error);
        }
    }

    // Get broadcast statistics
    async getBroadcastStats() {
        try {
            const statsQuery = `
                SELECT 
                    action_type,
                    COUNT(*) as count,
                    DATE(created_at) as date
                FROM admin_actions 
                WHERE action_type IN ('broadcast_message', 'targeted_message')
                AND created_at >= CURRENT_DATE - INTERVAL '30 days'
                GROUP BY action_type, DATE(created_at)
                ORDER BY date DESC
            `;

            const { rows } = await pool.query(statsQuery);
            
            const totalBroadcasts = rows
                .filter(r => r.action_type === 'broadcast_message')
                .reduce((sum, r) => sum + parseInt(r.count), 0);
                
            const totalTargeted = rows
                .filter(r => r.action_type === 'targeted_message')
                .reduce((sum, r) => sum + parseInt(r.count), 0);

            return {
                totalBroadcasts,
                totalTargeted,
                recentActivity: rows.slice(0, 10)
            };

        } catch (error) {
            logger.error('Error getting broadcast stats:', error);
            return {
                totalBroadcasts: 0,
                totalTargeted: 0,
                recentActivity: []
            };
        }
    }

    // Helper function for rate limiting
    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    // Schedule broadcast message (for future implementation)
    async scheduleBroadcast(message, userType, scheduledTime, adminId) {
        try {
            const query = `
                INSERT INTO scheduled_messages (message, user_type, scheduled_time, admin_id, status)
                VALUES ($1, $2, $3, $4, 'pending')
                RETURNING id
            `;
            
            const { rows } = await pool.query(query, [message, userType, scheduledTime, adminId]);
            
            return {
                success: true,
                message: 'Xabar rejalashtirildi',
                scheduleId: rows[0].id
            };
        } catch (error) {
            logger.error('Error scheduling broadcast:', error);
            return {
                success: false,
                message: 'Xabar rejalashtirish xatoligi'
            };
        }
    }
}

export default new BroadcastService();
