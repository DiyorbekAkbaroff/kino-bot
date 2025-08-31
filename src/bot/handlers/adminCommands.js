import { adminMainKeyboard } from "../../utils/keyboards.js";
import env from "../../config/env.js";
import messages from "../../constants/messages.js";
import logger from "../../utils/logger.js";

// Admin panel command
export const adminPanelHandler = async (ctx) => {
    try {
        const userId = ctx.from.id;
        
        // Check if user is admin
        if (!env.ADMIN_IDS.includes(userId.toString())) {
            return ctx.reply(messages.NO_ACCESS);
        }
        
        await ctx.reply(
            '👨‍💼 **Admin Panel**\n\nXush kelibsiz! Quyidagi bo\'limlardan birini tanlang:',
            {
                reply_markup: adminMainKeyboard().reply_markup,
                parse_mode: 'Markdown'
            }
        );
        
        logger.info(`Admin panel accessed by: ${userId} - ${ctx.from.first_name}`);
    } catch (error) {
        logger.error('Admin panel handler error:', error);
        await ctx.reply('❌ Xatolik yuz berdi. Qayta urinib ko\'ring.');
    }
};

// Quick stats command
export const quickStatsHandler = async (ctx) => {
    try {
        const userId = ctx.from.id;
        
        // Check if user is admin
        if (!env.ADMIN_IDS.includes(userId.toString())) {
            return ctx.reply(messages.NO_ACCESS);
        }
        
        // Import here to avoid circular dependency
        const adminStatsService = (await import("../../services/adminStatsService.js")).default;
        
        const stats = await adminStatsService.getGeneralStats();
        const userActivity = await adminStatsService.getUserActivityStats();
        
        const quickStatsText = `⚡ **Tezkor Statistika**\n\n` +
            `👥 Jami foydalanuvchilar: ${stats.totalUsers}\n` +
            `🟢 Bugun aktiv: ${userActivity.activeToday}\n` +
            `🎬 Jami kinolar: ${stats.totalMovies}\n` +
            `👁 Jami ko'rishlar: ${stats.totalViews}\n` +
            `⭐ O'rtacha reyting: ${stats.avgRating || 0}\n\n` +
            `📈 Admin panel uchun /admin buyrug'ini ishlating`;
        
        await ctx.reply(quickStatsText, { parse_mode: 'Markdown' });
        
    } catch (error) {
        logger.error('Quick stats handler error:', error);
        await ctx.reply('❌ Statistika olishda xatolik yuz berdi.');
    }
};

// System status command
export const systemStatusHandler = async (ctx) => {
    try {
        const userId = ctx.from.id;
        
        // Check if user is admin
        if (!env.ADMIN_IDS.includes(userId.toString())) {
            return ctx.reply(messages.NO_ACCESS);
        }
        
        const adminStatsService = (await import("../../services/adminStatsService.js")).default;
        const serverStatus = await adminStatsService.getServerStatus();
        
        const statusText = `🖥️ **Tizim Holati**\n\n` +
            `💾 Xotira: ${serverStatus.memory?.used || 'N/A'} / ${serverStatus.memory?.total || 'N/A'}\n` +
            `⏱️ Ish vaqti: ${serverStatus.uptime?.formatted || 'N/A'}\n` +
            `🔧 Node.js: ${serverStatus.nodeVersion || 'N/A'}\n` +
            `💿 Platform: ${serverStatus.platform || 'N/A'}\n\n` +
            `🗄️ DB ulanishlar: ${serverStatus.database?.connections?.active_connections || 'N/A'}\n` +
            `📊 DB hajmi: ${serverStatus.database?.dbSize?.size || 'N/A'}`;
        
        await ctx.reply(statusText, { parse_mode: 'Markdown' });
        
    } catch (error) {
        logger.error('System status handler error:', error);
        await ctx.reply('❌ Tizim holatini olishda xatolik yuz berdi.');
    }
};

// User management command
export const userManagementHandler = async (ctx) => {
    try {
        const userId = ctx.from.id;
        
        // Check if user is admin
        if (!env.ADMIN_IDS.includes(userId.toString())) {
            return ctx.reply(messages.NO_ACCESS);
        }
        
        const args = ctx.message.text.split(' ');
        if (args.length < 3) {
            return ctx.reply(
                '❌ **Format noto\'g\'ri!**\n\n' +
                '📝 **Foydalanish:**\n' +
                '• `/usermgmt block <user_id> [sabab]` - Foydalanuvchini bloklash\n' +
                '• `/usermgmt unblock <user_id>` - Blokdan chiqarish\n' +
                '• `/usermgmt info <user_id>` - Foydalanuvchi ma\'lumotlari\n' +
                '• `/usermgmt vip <user_id> [daraja] [kun]` - VIP status berish\n\n' +
                '**Misollar:**\n' +
                '• `/usermgmt block 123456 Spam yuborgan`\n' +
                '• `/usermgmt vip 123456 2 30` - VIP 2 daraja, 30 kun',
                { parse_mode: 'Markdown' }
            );
        }
        
        const action = args[1];
        const targetUserId = args[2];
        
        switch (action) {
            case 'info':
                await handleUserInfo(ctx, targetUserId);
                break;
            case 'block':
                await handleUserBlock(ctx, targetUserId);
                break;
            case 'unblock':
                await handleUserUnblock(ctx, targetUserId);
                break;
            case 'vip':
                await handleUserVip(ctx, targetUserId);
                break;
            default:
                await ctx.reply('❌ Noma\'lum amal. Yordam uchun `/usermgmt` yuboring.');
        }
        
    } catch (error) {
        logger.error('User management handler error:', error);
        await ctx.reply('❌ Foydalanuvchi boshqaruvida xatolik yuz berdi.');
    }
};

// Helper functions for user management
async function handleUserInfo(ctx, targetUserId) {
    try {
        const userManagementService = (await import("../../services/userManagementService.js")).default;
        
        const userDetails = await userManagementService.getUserDetails(targetUserId);
        if (!userDetails || !userDetails.user) {
            return ctx.reply('❌ Foydalanuvchi topilmadi.');
        }
        
        const { user, activity, favorites, ratings, blockStatus, vipStatus, lastActivity } = userDetails;
        const engagement = await userManagementService.getUserEngagementMetrics(targetUserId);
        
        let infoText = `👤 **Foydalanuvchi Ma'lumotlari**\n\n` +
            `🆔 ID: \`${user.user_id}\`\n` +
            `👤 Ism: ${user.first_name || 'Noma\'lum'}\n` +
            `📱 Username: ${user.username ? '@' + user.username : 'Yo\'q'}\n` +
            `📅 Ro'yxatdan o'tgan: ${new Date(user.created_at).toLocaleDateString('uz-UZ')}\n\n`;
        
        // Status indicators
        if (blockStatus) {
            infoText += `🚫 **BLOKLANGAN** - ${blockStatus.reason || 'Sabab ko\'rsatilmagan'}\n`;
        }
        if (vipStatus) {
            infoText += `👑 **VIP ${vipStatus.vip_level}** - ${vipStatus.expires_at ? 'Muddati: ' + new Date(vipStatus.expires_at).toLocaleDateString('uz-UZ') : 'Doimiy'}\n`;
        }
        
        // Activity stats
        infoText += `\n📊 **Faollik:**\n` +
            `• Jami faollik: ${activity?.total_activity || 0}\n` +
            `• Bugun: ${activity?.today_activity || 0}\n` +
            `• Bu hafta: ${activity?.week_activity || 0}\n` +
            `• Sevimlilar: ${favorites?.count || 0}\n` +
            `• Reytinglar: ${ratings?.count || 0}\n`;
        
        if (engagement.movies_watched > 0) {
            infoText += `• Ko\'rilgan kinolar: ${engagement.movies_watched}\n`;
        }
        
        if (lastActivity && lastActivity.length > 0) {
            infoText += `\n🕐 **So'nggi faollik:**\n`;
            lastActivity.slice(0, 3).forEach(act => {
                infoText += `• ${act.action} - ${new Date(act.created_at).toLocaleDateString('uz-UZ')}\n`;
            });
        }
        
        await ctx.reply(infoText, { parse_mode: 'Markdown' });
        
    } catch (error) {
        logger.error('User info error:', error);
        await ctx.reply('❌ Foydalanuvchi ma\'lumotlarini olishda xatolik.');
    }
}

async function handleUserBlock(ctx, targetUserId) {
    try {
        const userManagementService = (await import("../../services/userManagementService.js")).default;
        const adminId = ctx.from.id;
        
        // Get reason from message if provided
        const args = ctx.message.text.split(' ');
        const reason = args.slice(3).join(' ') || 'Admin tomonidan bloklangan';
        
        const result = await userManagementService.blockUser(targetUserId, adminId, reason);
        
        if (result.success) {
            await ctx.reply(`🚫 **${result.message}**\n\n` +
                `👤 Foydalanuvchi: \`${targetUserId}\`\n` +
                `📝 Sabab: ${reason}\n` +
                `👨‍💼 Admin: ${ctx.from.first_name}`);
        } else {
            await ctx.reply(`❌ ${result.message}`);
        }
        
    } catch (error) {
        logger.error('User block error:', error);
        await ctx.reply('❌ Foydalanuvchini bloklashda xatolik yuz berdi.');
    }
}

async function handleUserUnblock(ctx, targetUserId) {
    try {
        const userManagementService = (await import("../../services/userManagementService.js")).default;
        const adminId = ctx.from.id;
        
        const result = await userManagementService.unblockUser(targetUserId, adminId);
        
        if (result.success) {
            await ctx.reply(`✅ **${result.message}**\n\n` +
                `👤 Foydalanuvchi: \`${targetUserId}\`\n` +
                `👨‍💼 Admin: ${ctx.from.first_name}`);
        } else {
            await ctx.reply(`❌ ${result.message}`);
        }
        
    } catch (error) {
        logger.error('User unblock error:', error);
        await ctx.reply('❌ Foydalanuvchini blokdan chiqarishda xatolik yuz berdi.');
    }
}

async function handleUserVip(ctx, targetUserId) {
    try {
        const userManagementService = (await import("../../services/userManagementService.js")).default;
        const adminId = ctx.from.id;
        
        // Parse VIP level and expiry from command
        const args = ctx.message.text.split(' ');
        const level = parseInt(args[3]) || 1;
        const expiresInDays = parseInt(args[4]) || null;
        
        const result = await userManagementService.setVipStatus(targetUserId, adminId, true, level, expiresInDays);
        
        if (result.success) {
            let vipText = `👑 **${result.message}**\n\n` +
                `👤 Foydalanuvchi: \`${targetUserId}\`\n` +
                `⭐ Daraja: VIP ${level}\n`;
            
            if (expiresInDays) {
                vipText += `⏰ Muddati: ${expiresInDays} kun\n`;
            } else {
                vipText += `⏰ Muddati: Doimiy\n`;
            }
            
            vipText += `👨‍💼 Admin: ${ctx.from.first_name}`;
            
            await ctx.reply(vipText);
        } else {
            await ctx.reply(`❌ ${result.message}`);
        }
        
    } catch (error) {
        logger.error('User VIP error:', error);
        await ctx.reply('❌ VIP status berishda xatolik yuz berdi.');
    }
}
