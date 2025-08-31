import env from '../../config/env.js';
import logger from '../../utils/logger.js';
import channelService from '../../services/channelService.js';
import { channelManagementKeyboard } from '../../utils/keyboards.js';

// Kanal qo'shish inline handler
export const handleAddChannelInline = async (ctx) => {
    try {
        const userId = ctx.from.id;
        
        // Admin tekshiruvi
        if (!env.ADMIN_IDS.includes(userId.toString())) {
            return ctx.answerCbQuery('❌ Sizda bu buyruq uchun ruxsat yo\'q!');
        }

        // Maksimal 5 ta kanal tekshiruvi
        const activeChannels = channelService.getActiveChannels();
        if (activeChannels.length >= 5) {
            return ctx.answerCbQuery('❌ Maksimal 5 ta kanal qo\'shish mumkin!');
        }

        const text = `➕ **Kanal Qo'shish**\n\n` +
            `📝 **Format:**\n` +
            `Kanal ID | Kanal Link | Kanal Nomi\n\n` +
            `**Misol:**\n` +
            `@kino_kanal | https://t.me/kino_kanal | Kino Kanali\n\n` +
            `📊 **Joriy holat:** ${activeChannels.length}/5 kanal\n\n` +
            `💡 **Eslatma:** Har bir qism "|" belgisi bilan ajratilishi kerak`;

        await ctx.editMessageText(text, {
            reply_markup: channelManagementKeyboard().reply_markup,
            parse_mode: 'Markdown'
        });

        // Session yaratish
        const sessionKey = `add_channel_${userId}`;
        global.adminSessions = global.adminSessions || {};
        global.adminSessions[sessionKey] = {
            type: 'add_channel',
            userId: userId,
            timestamp: Date.now()
        };

        await ctx.answerCbQuery('📝 Kanal ma\'lumotlarini yuborishingiz mumkin');
        
    } catch (error) {
        logger.error('Add channel inline error:', error);
        await ctx.answerCbQuery('❌ Xatolik yuz berdi');
    }
};

// Kanal o'chirish inline handler
export const handleRemoveChannelInline = async (ctx) => {
    try {
        const userId = ctx.from.id;
        
        // Admin tekshiruvi
        if (!env.ADMIN_IDS.includes(userId.toString())) {
            return ctx.answerCbQuery('❌ Sizda bu buyruq uchun ruxsat yo\'q!');
        }

        const activeChannels = channelService.getActiveChannels();
        
        if (activeChannels.length === 0) {
            return ctx.answerCbQuery('❌ O\'chiriladigan kanal yo\'q!');
        }

        let text = `➖ **Kanal O'chirish**\n\n`;
        text += `📋 **Mavjud kanallar:**\n`;
        
        activeChannels.forEach((channel, index) => {
            text += `${index + 1}. ${channel.channel_name}\n`;
            text += `   🆔 ID: \`${channel.channel_id}\`\n\n`;
        });
        
        text += `📝 **Format:** Kanal ID ni yuboring\n`;
        text += `**Misol:** @kino_kanal`;

        await ctx.editMessageText(text, {
            reply_markup: channelManagementKeyboard().reply_markup,
            parse_mode: 'Markdown'
        });

        // Session yaratish
        const sessionKey = `remove_channel_${userId}`;
        global.adminSessions = global.adminSessions || {};
        global.adminSessions[sessionKey] = {
            type: 'remove_channel',
            userId: userId,
            timestamp: Date.now()
        };

        await ctx.answerCbQuery('📝 O\'chiriladigan kanal ID sini yuboring');
        
    } catch (error) {
        logger.error('Remove channel inline error:', error);
        await ctx.answerCbQuery('❌ Xatolik yuz berdi');
    }
};

// Majburiy obunani yoqish/o'chirish inline handler
export const handleToggleSubscriptionInline = async (ctx) => {
    try {
        const userId = ctx.from.id;
        
        // Admin tekshiruvi
        if (!env.ADMIN_IDS.includes(userId.toString())) {
            return ctx.answerCbQuery('❌ Sizda bu buyruq uchun ruxsat yo\'q!');
        }

        const currentStatus = channelService.isMandatorySubscriptionEnabled();
        const newStatus = !currentStatus;
        
        const result = await channelService.setMandatorySubscription(newStatus);

        if (result.success) {
            const text = `🔄 **Majburiy Obuna ${newStatus ? 'Yoqildi' : 'O\'chirildi'}!**\n\n` +
                `⚙️ **Yangi holat:** ${newStatus ? '✅ Faol' : '❌ Nofaol'}\n\n` +
                `${newStatus ? 
                    '🔒 Endi foydalanuvchilar barcha kanallarga obuna bo\'lishi shart!' : 
                    '🔓 Foydalanuvchilar kanalga obuna bo\'lmasdan ham bot ishlatishi mumkin.'
                }\n\n` +
                `📊 **Faol kanallar:** ${channelService.getActiveChannels().length} ta`;

            await ctx.editMessageText(text, {
                reply_markup: channelManagementKeyboard().reply_markup,
                parse_mode: 'Markdown'
            });

            await ctx.answerCbQuery(`✅ Majburiy obuna ${newStatus ? 'yoqildi' : 'o\'chirildi'}!`);
            
            logger.info(`Admin ${userId} ${newStatus ? 'enabled' : 'disabled'} mandatory subscription`);
        } else {
            await ctx.answerCbQuery(`❌ Xatolik: ${result.error}`);
        }
    } catch (error) {
        logger.error('Toggle subscription inline error:', error);
        await ctx.answerCbQuery('❌ Xatolik yuz berdi');
    }
};

// Kanallar ro'yxati inline handler
export const handleListChannelsInline = async (ctx) => {
    try {
        const userId = ctx.from.id;
        
        // Admin tekshiruvi
        if (!env.ADMIN_IDS.includes(userId.toString())) {
            return ctx.answerCbQuery('❌ Sizda bu buyruq uchun ruxsat yo\'q!');
        }

        const channels = channelService.getActiveChannels();
        const isMandatory = channelService.isMandatorySubscriptionEnabled();

        let text = `📋 **Kanallar Ro'yxati**\n\n`;
        text += `⚙️ **Majburiy obuna:** ${isMandatory ? '✅ Yoqilgan' : '❌ O\'chirilgan'}\n\n`;

        if (channels.length > 0) {
            text += `📺 **Faol kanallar (${channels.length}/5):**\n\n`;
            
            channels.forEach((channel, index) => {
                text += `${index + 1}. **${channel.channel_name}**\n`;
                text += `   🆔 ID: \`${channel.channel_id}\`\n`;
                text += `   🔗 Link: ${channel.channel_link}\n`;
                text += `   📊 Prioritet: ${channel.priority}\n`;
                text += `   📅 Qo'shilgan: ${new Date(channel.created_at).toLocaleDateString('uz-UZ')}\n\n`;
            });
        } else {
            text += `📺 **Faol kanallar:** Hech qanday kanal qo'shilmagan\n\n`;
        }

        text += `🎛️ **Boshqaruv:** Tugmalar orqali kanallarni boshqaring`;

        await ctx.editMessageText(text, {
            reply_markup: channelManagementKeyboard().reply_markup,
            parse_mode: 'Markdown'
        });

        await ctx.answerCbQuery('📋 Kanallar ro\'yxati yangilandi');
        
        logger.info(`Admin ${userId} viewed channels list via inline`);
    } catch (error) {
        logger.error('List channels inline error:', error);
        await ctx.answerCbQuery('❌ Xatolik yuz berdi');
    }
};

// Text message handler for channel sessions
export const handleChannelSessionMessage = async (ctx) => {
    try {
        const userId = ctx.from.id;
        const messageText = ctx.message.text;
        
        global.adminSessions = global.adminSessions || {};
        
        // Add channel session
        const addSessionKey = `add_channel_${userId}`;
        if (global.adminSessions[addSessionKey]) {
            const parts = messageText.split('|').map(part => part.trim());
            
            if (parts.length !== 3) {
                return ctx.reply(
                    '❌ **Noto\'g\'ri format!**\n\n' +
                    '📝 **To\'g\'ri format:**\n' +
                    'Kanal ID | Kanal Link | Kanal Nomi\n\n' +
                    '**Misol:**\n' +
                    '@kino_kanal | https://t.me/kino_kanal | Kino Kanali',
                    { parse_mode: 'Markdown' }
                );
            }

            const [channelId, channelLink, channelName] = parts;
            
            // Maksimal 5 ta kanal tekshiruvi
            const activeChannels = channelService.getActiveChannels();
            if (activeChannels.length >= 5) {
                delete global.adminSessions[addSessionKey];
                return ctx.reply('❌ Maksimal 5 ta kanal qo\'shish mumkin!');
            }

            const result = await channelService.addChannel(
                channelId,
                channelLink,
                channelName,
                activeChannels.length + 1
            );

            if (result.success) {
                await ctx.reply(
                    `✅ **Kanal muvaffaqiyatli qo'shildi!**\n\n` +
                    `📺 **Nomi:** ${channelName}\n` +
                    `🆔 **ID:** \`${channelId}\`\n` +
                    `🔗 **Link:** ${channelLink}\n` +
                    `📊 **Prioritet:** ${result.channel.priority}`,
                    { parse_mode: 'Markdown' }
                );
                
                logger.info(`Admin ${userId} added channel via inline: ${channelName} (${channelId})`);
            } else {
                await ctx.reply(`❌ Kanal qo'shishda xatolik: ${result.error}`);
            }
            
            delete global.adminSessions[addSessionKey];
            return true;
        }

        // Remove channel session
        const removeSessionKey = `remove_channel_${userId}`;
        if (global.adminSessions[removeSessionKey]) {
            const channelId = messageText.trim();
            
            const result = await channelService.removeChannel(channelId);

            if (result.success) {
                await ctx.reply(
                    `✅ **Kanal muvaffaqiyatli o'chirildi!**\n\n` +
                    `🆔 **ID:** \`${channelId}\``,
                    { parse_mode: 'Markdown' }
                );
                
                logger.info(`Admin ${userId} removed channel via inline: ${channelId}`);
            } else {
                await ctx.reply(`❌ Kanal o'chirishda xatolik: ${result.error}`);
            }
            
            delete global.adminSessions[removeSessionKey];
            return true;
        }

        return false; // Session topilmadi
    } catch (error) {
        logger.error('Channel session message error:', error);
        await ctx.reply('❌ Xatolik yuz berdi. Qayta urinib ko\'ring.');
        return false;
    }
};
