import env from "../config/env.js";
import { bot } from "../bot/bot.js";
import logger from "../utils/logger.js";
import pool from "../config/db.js";

class ChannelService {
    constructor() {
        this.channels = [];
        this.mandatorySubscription = false;
        this.loadChannels();
    }

    // Kanallarni yuklash
    async loadChannels() {
        try {
            const result = await pool.query(
                'SELECT * FROM channels WHERE is_active = true ORDER BY priority ASC'
            );
            this.channels = result.rows;
            
            // Majburiy obuna holatini yuklash
            const settingResult = await pool.query(
                'SELECT value FROM bot_settings WHERE key = $1',
                ['mandatory_subscription']
            );
            
            if (settingResult.rows.length > 0) {
                this.mandatorySubscription = settingResult.rows[0].value === 'true';
            }
        } catch (error) {
            logger.error('Error loading channels:', error);
            // Fallback to env variables
            if (env.CHANNEL_ID && env.CHANNEL_LINK) {
                this.channels = [{
                    id: 1,
                    channel_id: env.CHANNEL_ID,
                    channel_link: env.CHANNEL_LINK,
                    channel_name: 'Main Channel',
                    is_active: true,
                    priority: 1
                }];
            }
        }
    }

    // Kanal qo'shish
    async addChannel(channelId, channelLink, channelName, priority = 1) {
        try {
            const result = await pool.query(
                'INSERT INTO channels (channel_id, channel_link, channel_name, priority, is_active) VALUES ($1, $2, $3, $4, true) RETURNING *',
                [channelId, channelLink, channelName, priority]
            );
            
            await this.loadChannels(); // Kanallarni qayta yuklash
            logger.info(`Channel added: ${channelName} (${channelId})`);
            return { success: true, channel: result.rows[0] };
        } catch (error) {
            logger.error('Error adding channel:', error);
            return { success: false, error: error.message };
        }
    }

    // Kanal o'chirish
    async removeChannel(channelId) {
        try {
            await pool.query(
                'UPDATE channels SET is_active = false WHERE channel_id = $1',
                [channelId]
            );
            
            await this.loadChannels();
            logger.info(`Channel deactivated: ${channelId}`);
            return { success: true };
        } catch (error) {
            logger.error('Error removing channel:', error);
            return { success: false, error: error.message };
        }
    }

    // Majburiy obuna yoqish/o'chirish
    async setMandatorySubscription(enabled) {
        try {
            await pool.query(
                'INSERT INTO bot_settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET value = $2',
                ['mandatory_subscription', enabled.toString()]
            );
            
            this.mandatorySubscription = enabled;
            logger.info(`Mandatory subscription ${enabled ? 'enabled' : 'disabled'}`);
            return { success: true };
        } catch (error) {
            logger.error('Error setting mandatory subscription:', error);
            return { success: false, error: error.message };
        }
    }

    // Foydalanuvchini barcha kanallarda tekshirish
    async checkUserSubscription(userId) {
        try {
            // Agar majburiy obuna o'chirilgan bo'lsa, ruxsat berish
            if (!this.mandatorySubscription) {
                return { subscribed: true, missingChannels: [] };
            }

            // Agar kanallar yo'q bo'lsa, ruxsat berish
            if (this.channels.length === 0) {
                logger.warn('No channels configured, allowing access');
                return { subscribed: true, missingChannels: [] };
            }

            const missingChannels = [];
            
            for (const channel of this.channels) {
                try {
                    const member = await bot.telegram.getChatMember(channel.channel_id, userId);
                    const status = member.status;
                    
                    if (!["member", "administrator", "creator"].includes(status)) {
                        missingChannels.push(channel);
                    }
                } catch (error) {
                    logger.error(`Error checking subscription for channel ${channel.channel_id}:`, error);
                    // Agar kanal mavjud bo'lmasa yoki xatolik bo'lsa, uni majburiy ro'yxatdan chiqarish
                    if (error.message.includes('chat not found') || error.message.includes('Bad Request')) {
                        continue;
                    }
                    missingChannels.push(channel);
                }
            }

            return {
                subscribed: missingChannels.length === 0,
                missingChannels: missingChannels
            };
        } catch (error) {
            logger.error('Error checking user subscription:', error);
            // Xatolik bo'lsa, development rejimida ruxsat berish
            if (env.NODE_ENV === 'development') {
                return { subscribed: true, missingChannels: [] };
            }
            return { subscribed: false, missingChannels: this.channels };
        }
    }

    // Barcha faol kanallar ro'yxati
    getActiveChannels() {
        return this.channels.filter(channel => channel.is_active);
    }

    // Majburiy obuna holati
    isMandatorySubscriptionEnabled() {
        return this.mandatorySubscription;
    }

    // Kanal ma'lumotlarini yangilash
    async updateChannel(channelId, updates) {
        try {
            const setClause = Object.keys(updates)
                .map((key, index) => `${key} = $${index + 2}`)
                .join(', ');
            
            const values = [channelId, ...Object.values(updates)];
            
            await pool.query(
                `UPDATE channels SET ${setClause} WHERE channel_id = $1`,
                values
            );
            
            await this.loadChannels();
            return { success: true };
        } catch (error) {
            logger.error('Error updating channel:', error);
            return { success: false, error: error.message };
        }
    }

    // Legacy support - eski checkUser funksiyasi
    async checkUser(userId) {
        const result = await this.checkUserSubscription(userId);
        return result.subscribed;
    }
}

// Singleton instance
const channelService = new ChannelService();

export default channelService;
