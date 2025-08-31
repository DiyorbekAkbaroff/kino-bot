import logger from "../../utils/logger.js";
import broadcastService from "../../services/broadcastService.js";
import userManagementService from "../../services/userManagementService.js";
import env from "../../config/env.js";
import { adminMessagesKeyboard } from "../../utils/keyboards.js";

class BroadcastHandler {
    constructor() {
        this.pendingBroadcasts = new Map(); // Store pending broadcast sessions
        this.pendingTargeted = new Map(); // Store pending targeted message sessions
    }

    // Handle broadcast command from admin panel
    async handleBroadcastCommand(ctx, userType = 'all') {
        try {
            const userId = ctx.from.id;
            
            // Check admin permission
            if (!env.ADMIN_IDS.includes(userId.toString())) {
                return ctx.reply('❌ Sizda bu buyruq uchun ruxsat yo\'q');
            }

            const typeNames = {
                'all': 'Barcha foydalanuvchilar',
                'active': 'Faol foydalanuvchilar (7 kun)',
                'vip': 'VIP foydalanuvchilar',
                'new': 'Yangi foydalanuvchilar (7 kun)',
                'inactive': 'Nofaol foydalanuvchilar'
            };

            // Get recipient count
            const recipients = await broadcastService.getRecipients(userType);
            
            // Store pending broadcast session
            this.pendingBroadcasts.set(userId, {
                userType,
                recipientCount: recipients.length,
                timestamp: Date.now()
            });

            const message = `📢 **${typeNames[userType]}ga Xabar Yuborish**\n\n` +
                `👥 **Qabul qiluvchilar:** ${recipients.length} ta foydalanuvchi\n\n` +
                `📝 **Keyingi qadam:** Yubormoqchi bo'lgan xabaringizni yuboring.\n\n` +
                `⚠️ **Diqqat:**\n` +
                `• Xabar yuborilgandan keyin qaytarib bo'lmaydi\n` +
                `• Barcha foydalanuvchilarga bir vaqtda yuboriladi\n` +
                `• Bloklangan foydalanuvchilarga yuborilmaydi\n\n` +
                `❌ **Bekor qilish uchun:** /cancel yuboring`;

            if (ctx.callbackQuery) {
                await ctx.editMessageText(message, {
                    parse_mode: 'Markdown'
                });
            } else {
                await ctx.reply(message, {
                    parse_mode: 'Markdown'
                });
            }

            logger.info(`Broadcast session started by admin ${userId} for ${userType} (${recipients.length} recipients)`);

        } catch (error) {
            logger.error('Broadcast command error:', error);
            await ctx.reply('❌ Xatolik yuz berdi. Qayta urinib ko\'ring.');
        }
    }

    // Handle targeted message command
    async handleTargetedCommand(ctx) {
        try {
            const userId = ctx.from.id;
            
            if (!env.ADMIN_IDS.includes(userId.toString())) {
                return ctx.reply('❌ Sizda bu buyruq uchun ruxsat yo\'q');
            }

            this.pendingTargeted.set(userId, {
                timestamp: Date.now()
            });

            const message = `💬 **Shaxsiy Xabar Yuborish**\n\n` +
                `📝 **Format:** \`<user_id> <xabar>\`\n\n` +
                `**Misollar:**\n` +
                `\`123456789 Salom! Sizga maxsus taklifimiz bor.\`\n` +
                `\`987654321 Hisobingiz yangilandi.\`\n\n` +
                `💡 **Maslahat:** Foydalanuvchi ID sini olish uchun /usermgmt info buyrug'idan foydalaning.\n\n` +
                `❌ **Bekor qilish:** /cancel`;

            if (ctx.callbackQuery) {
                await ctx.editMessageText(message, {
                    parse_mode: 'Markdown'
                });
            } else {
                await ctx.reply(message, {
                    parse_mode: 'Markdown'
                });
            }

        } catch (error) {
            logger.error('Targeted command error:', error);
            await ctx.reply('❌ Xatolik yuz berdi. Qayta urinib ko\'ring.');
        }
    }

    // Process incoming message for broadcast/targeted
    async handleIncomingMessage(ctx) {
        try {
            const userId = ctx.from.id;
            const messageText = ctx.message.text;

            // Check if user has pending broadcast
            if (this.pendingBroadcasts.has(userId)) {
                await this.processBroadcastMessage(ctx, messageText);
                return true;
            }

            // Check if user has pending targeted message
            if (this.pendingTargeted.has(userId)) {
                await this.processTargetedMessage(ctx, messageText);
                return true;
            }

            return false; // No pending session
        } catch (error) {
            logger.error('Handle incoming message error:', error);
            return false;
        }
    }

    // Process broadcast message
    async processBroadcastMessage(ctx, messageText) {
        try {
            const userId = ctx.from.id;
            const session = this.pendingBroadcasts.get(userId);

            if (!session) return;

            // Check session timeout (5 minutes)
            if (Date.now() - session.timestamp > 300000) {
                this.pendingBroadcasts.delete(userId);
                return ctx.reply('⏰ Sessiya muddati tugadi. Qayta boshlang.');
            }

            // Cancel command
            if (messageText === '/cancel') {
                this.pendingBroadcasts.delete(userId);
                return ctx.reply('❌ Xabar yuborish bekor qilindi.');
            }

            // Validate message
            if (!messageText || messageText.trim().length === 0) {
                return ctx.reply('❌ Xabar bo\'sh bo\'lishi mumkin emas. Qayta yuboring yoki /cancel buyrug\'ini ishlating.');
            }

            if (messageText.length > 4000) {
                return ctx.reply('❌ Xabar juda uzun (maksimal 4000 belgi). Qisqartiring.');
            }

            // Show confirmation
            const confirmMessage = `✅ **Xabar Tasdiqlash**\n\n` +
                `👥 **Qabul qiluvchilar:** ${session.recipientCount} ta ${session.userType} foydalanuvchi\n\n` +
                `📝 **Xabar:**\n${messageText}\n\n` +
                `❓ **Yuborishni tasdiqlaysizmi?**\n\n` +
                `✅ Tasdiqlash: /confirm\n` +
                `❌ Bekor qilish: /cancel`;

            // Store message in session
            session.message = messageText;
            this.pendingBroadcasts.set(userId, session);

            await ctx.reply(confirmMessage, {
                parse_mode: 'Markdown'
            });

        } catch (error) {
            logger.error('Process broadcast message error:', error);
            await ctx.reply('❌ Xatolik yuz berdi. Qayta urinib ko\'ring.');
        }
    }

    // Process targeted message
    async processTargetedMessage(ctx, messageText) {
        try {
            const userId = ctx.from.id;
            const session = this.pendingTargeted.get(userId);

            if (!session) return;

            // Check session timeout
            if (Date.now() - session.timestamp > 300000) {
                this.pendingTargeted.delete(userId);
                return ctx.reply('⏰ Sessiya muddati tugadi. Qayta boshlang.');
            }

            // Cancel command
            if (messageText === '/cancel') {
                this.pendingTargeted.delete(userId);
                return ctx.reply('❌ Xabar yuborish bekor qilindi.');
            }

            // Parse message format: <user_id> <message>
            const parts = messageText.trim().split(' ');
            if (parts.length < 2) {
                return ctx.reply('❌ Noto\'g\'ri format. Misol: `123456789 Sizning xabaringiz`', {
                    parse_mode: 'Markdown'
                });
            }

            const targetUserId = parts[0];
            const message = parts.slice(1).join(' ');

            // Validate user ID
            if (!/^\d+$/.test(targetUserId)) {
                return ctx.reply('❌ Foydalanuvchi ID faqat raqamlardan iborat bo\'lishi kerak.');
            }

            // Check if user exists
            const userExists = await userManagementService.getUserDetails(targetUserId);
            if (!userExists.success) {
                return ctx.reply('❌ Bunday foydalanuvchi topilmadi.');
            }

            // Send targeted message
            this.pendingTargeted.delete(userId);
            
            const result = await broadcastService.sendTargetedMessage(
                ctx.telegram, 
                targetUserId, 
                message, 
                userId
            );

            if (result.success) {
                await ctx.reply(`${result.message}\n\n👤 **Qabul qiluvchi:** ${userExists.user.first_name || 'Noma\'lum'} (${targetUserId})`);
            } else {
                await ctx.reply(result.message);
            }

        } catch (error) {
            logger.error('Process targeted message error:', error);
            await ctx.reply('❌ Xatolik yuz berdi. Qayta urinib ko\'ring.');
        }
    }

    // Handle confirmation command
    async handleConfirmCommand(ctx) {
        try {
            const userId = ctx.from.id;
            const session = this.pendingBroadcasts.get(userId);

            if (!session || !session.message) {
                return ctx.reply('❌ Tasdiqlanadigan xabar topilmadi.');
            }

            // Remove session
            this.pendingBroadcasts.delete(userId);

            // Show sending message
            const sendingMsg = await ctx.reply('📤 Xabar yuborilmoqda... Iltimos kuting.');

            // Send broadcast
            const result = await broadcastService.sendBroadcastMessage(
                ctx.telegram,
                session.message,
                userId,
                session.userType
            );

            // Delete sending message
            try {
                await ctx.deleteMessage(sendingMsg.message_id);
            } catch (e) {
                // Ignore delete error
            }

            // Send result
            await ctx.reply(result.message, {
                parse_mode: 'Markdown'
            });

            logger.info(`Broadcast completed by admin ${userId}: ${result.successCount}/${result.totalRecipients} sent`);

        } catch (error) {
            logger.error('Handle confirm command error:', error);
            await ctx.reply('❌ Xatolik yuz berdi. Qayta urinib ko\'ring.');
        }
    }

    // Handle cancel command
    async handleCancelCommand(ctx) {
        const userId = ctx.from.id;
        
        if (this.pendingBroadcasts.has(userId)) {
            this.pendingBroadcasts.delete(userId);
            await ctx.reply('❌ Ommaviy xabar yuborish bekor qilindi.');
            return true;
        }

        if (this.pendingTargeted.has(userId)) {
            this.pendingTargeted.delete(userId);
            await ctx.reply('❌ Shaxsiy xabar yuborish bekor qilindi.');
            return true;
        }

        return false;
    }

    // Clean expired sessions
    cleanExpiredSessions() {
        const now = Date.now();
        const timeout = 300000; // 5 minutes

        for (const [userId, session] of this.pendingBroadcasts.entries()) {
            if (now - session.timestamp > timeout) {
                this.pendingBroadcasts.delete(userId);
            }
        }

        for (const [userId, session] of this.pendingTargeted.entries()) {
            if (now - session.timestamp > timeout) {
                this.pendingTargeted.delete(userId);
            }
        }
    }

    // Get broadcast statistics for admin
    async getBroadcastStatistics(ctx) {
        try {
            const stats = await broadcastService.getBroadcastStats();
            
            let text = `📊 **Xabar Yuborish Statistikasi**\n\n`;
            text += `📢 **Ommaviy xabarlar:** ${stats.totalBroadcasts}\n`;
            text += `💬 **Shaxsiy xabarlar:** ${stats.totalTargeted}\n`;
            text += `📅 **So'nggi 30 kun ichida**\n\n`;

            if (stats.recentActivity.length > 0) {
                text += `📋 **So'nggi faollik:**\n`;
                stats.recentActivity.slice(0, 5).forEach((activity, index) => {
                    const date = new Date(activity.date).toLocaleDateString('uz-UZ');
                    const type = activity.action_type === 'broadcast_message' ? 'Ommaviy' : 'Shaxsiy';
                    text += `${index + 1}. ${type} - ${activity.count} ta (${date})\n`;
                });
            }

            await ctx.reply(text, {
                parse_mode: 'Markdown'
            });

        } catch (error) {
            logger.error('Get broadcast statistics error:', error);
            await ctx.reply('❌ Statistikani olishda xatolik yuz berdi.');
        }
    }
}

export default new BroadcastHandler();
