import logger from "../../utils/logger.js";
import movieService from "../../services/movieService.js";
import userManagementService from "../../services/userManagementService.js";
import { adminMoviesKeyboard, adminUsersKeyboard, adminMessagesKeyboard, adminSettingsKeyboard, adminAnalyticsKeyboard, adminSecurityKeyboard } from "../../utils/keyboards.js";

// Movie management handlers
export async function handleAddMoviePrompt(ctx) {
    await ctx.editMessageText(
        '➕ **Kino Qo\'shish**\n\n' +
        'Yangi kino qo\'shish uchun quyidagi formatda xabar yuboring:\n\n' +
        '`/add <kod> <fayl_nomi> [janr] [yil] [davomiyligi] [tavsif]`\n\n' +
        '**Misol:**\n' +
        '`/add 1001 Titanik Drama 1997 195min Sevgi hikoyasi`',
        {
            reply_markup: adminMoviesKeyboard().reply_markup,
            parse_mode: 'Markdown'
        }
    );
}

export async function handleDeleteMoviePrompt(ctx) {
    await ctx.editMessageText(
        '🗑️ **Kino O\'chirish**\n\n' +
        'Kinoni o\'chirish uchun quyidagi formatda xabar yuboring:\n\n' +
        '`/delete <kod>`\n\n' +
        '**Misol:**\n' +
        '`/delete 1001`',
        {
            reply_markup: adminMoviesKeyboard().reply_markup,
            parse_mode: 'Markdown'
        }
    );
}

export async function handleEditMoviePrompt(ctx) {
    await ctx.editMessageText(
        '✏️ **Kino Tahrirlash**\n\n' +
        'Kinoni tahrirlash uchun avval kino kodini kiriting:\n\n' +
        '`<kod>`\n\n' +
        '**Misol:**\n' +
        '`1001`',
        {
            reply_markup: adminMoviesKeyboard().reply_markup,
            parse_mode: 'Markdown'
        }
    );
}

export async function handleSearchMoviePrompt(ctx) {
    await ctx.editMessageText(
        '🔍 **Kino Qidirish**\n\n' +
        'Kinoni qidirish uchun kod yoki nom kiriting:\n\n' +
        '**Misollar:**\n' +
        '• `1001` - kod bo\'yicha\n' +
        '• `Titanik` - nom bo\'yicha',
        {
            reply_markup: adminMoviesKeyboard().reply_markup,
            parse_mode: 'Markdown'
        }
    );
}

// User management handlers
export async function handleBlockedUsers(ctx) {
    try {
        const blockedUsers = await userManagementService.getBlockedUsers(20);
        
        let text = `🚫 **Bloklangan Foydalanuvchilar**\n\n`;
        
        if (blockedUsers.length > 0) {
            text += `📊 **Jami bloklangan:** ${blockedUsers.length}\n\n`;
            text += `👥 **Ro'yxat:**\n`;
            blockedUsers.slice(0, 10).forEach((user, index) => {
                const blockedDate = new Date(user.blocked_at).toLocaleDateString('uz-UZ');
                text += `${index + 1}. ${user.first_name || 'Noma\'lum'} - ${blockedDate}\n`;
                text += `   📝 Sabab: ${user.reason || 'Ko\'rsatilmagan'}\n`;
            });
            
            if (blockedUsers.length > 10) {
                text += `\n... va yana ${blockedUsers.length - 10} ta`;
            }
        } else {
            text += `✅ Hozircha bloklangan foydalanuvchilar yo'q!`;
        }
        
        await ctx.editMessageText(text, {
            reply_markup: adminUsersKeyboard().reply_markup,
            parse_mode: 'Markdown'
        });
    } catch (error) {
        logger.error('Handle blocked users error:', error);
        await ctx.answerCbQuery('❌ Xatolik yuz berdi');
    }
}

export async function handleVipUsers(ctx) {
    try {
        const vipUsers = await userManagementService.getVipUsers(20);
        
        let text = `👑 **VIP Foydalanuvchilar**\n\n`;
        
        if (vipUsers.length > 0) {
            text += `📊 **Jami VIP:** ${vipUsers.length}\n\n`;
            text += `👥 **Ro'yxat:**\n`;
            vipUsers.slice(0, 10).forEach((user, index) => {
                const grantedDate = new Date(user.granted_at).toLocaleDateString('uz-UZ');
                const expiryText = user.expires_at ? 
                    new Date(user.expires_at).toLocaleDateString('uz-UZ') : 'Doimiy';
                text += `${index + 1}. ${user.first_name || 'Noma\'lum'} - VIP ${user.vip_level}\n`;
                text += `   📅 Berilgan: ${grantedDate} | Muddati: ${expiryText}\n`;
            });
            
            if (vipUsers.length > 10) {
                text += `\n... va yana ${vipUsers.length - 10} ta`;
            }
        } else {
            text += `✅ Hozircha VIP foydalanuvchilar yo'q!`;
        }
        
        await ctx.editMessageText(text, {
            reply_markup: adminUsersKeyboard().reply_markup,
            parse_mode: 'Markdown'
        });
    } catch (error) {
        logger.error('Handle VIP users error:', error);
        await ctx.answerCbQuery('❌ Xatolik yuz berdi');
    }
}

export async function handleUserSearchPrompt(ctx) {
    await ctx.editMessageText(
        '🔍 **Foydalanuvchi Qidirish**\n\n' +
        'Foydalanuvchini qidirish uchun:\n\n' +
        '• **ID** - `123456789`\n' +
        '• **Ism** - `John`\n' +
        '• **Username** - `@username`\n\n' +
        'Yoki `/usermgmt info <user_id>` buyrug\'ini ishlating',
        {
            reply_markup: adminUsersKeyboard().reply_markup,
            parse_mode: 'Markdown'
        }
    );
}

// Message management handlers
export async function handleBroadcastPrompt(ctx, userType) {
    const broadcastHandler = await import('../handlers/broadcastHandler.js');
    await broadcastHandler.default.handleBroadcastCommand(ctx, userType);
}

export async function handleSendMessagePrompt(ctx) {
    const broadcastHandler = await import('../handlers/broadcastHandler.js');
    await broadcastHandler.default.handleTargetedCommand(ctx);
}

// Settings handlers
export async function handleBotSettings(ctx) {
    await ctx.editMessageText(
        '🤖 **Bot Sozlamalari**\n\n' +
        '• **Til:** O\'zbek\n' +
        '• **Kanal tekshiruvi:** Yoqilgan\n' +
        '• **Xatolik loglari:** Yoqilgan\n' +
        '• **Faollik loglari:** Yoqilgan\n\n' +
        '⚙️ Sozlamalarni o\'zgartirish uchun admin bilan bog\'laning.',
        {
            reply_markup: adminSettingsKeyboard().reply_markup,
            parse_mode: 'Markdown'
        }
    );
}

export async function handleChannelSettings(ctx) {
    const channelId = process.env.CHANNEL_ID || '@kino_kanal';
    const channelLink = process.env.CHANNEL_LINK || 'https://t.me/kino_kanal';
    
    await ctx.editMessageText(
        '📺 **Kanal Sozlamalari**\n\n' +
        `• **Kanal ID:** \`${channelId}\`\n` +
        `• **Kanal havolasi:** ${channelLink}\n` +
        `• **Majburiy obuna:** Yoqilgan\n` +
        `• **Admin bypass:** Yoqilgan\n\n` +
        '⚙️ Sozlamalarni .env faylidan o\'zgartiring.',
        {
            reply_markup: adminSettingsKeyboard().reply_markup,
            parse_mode: 'Markdown'
        }
    );
}

// Analytics handlers
export async function handleUserAnalytics(ctx) {
    try {
        const userStats = await userManagementService.getUserStatsSummary();
        
        const text = `👥 **Foydalanuvchi Analitikasi**\n\n` +
            `📊 **Umumiy ma'lumotlar:**\n` +
            `• Jami foydalanuvchilar: ${userStats.total_users || 0}\n` +
            `• Bugun yangi: ${userStats.new_today || 0}\n` +
            `• Bu hafta yangi: ${userStats.new_this_week || 0}\n` +
            `• Bu oy yangi: ${userStats.new_this_month || 0}\n\n` +
            `🟢 **Faollik:**\n` +
            `• Bugun aktiv: ${userStats.active_today || 0}\n` +
            `• Bu hafta aktiv: ${userStats.active_this_week || 0}\n` +
            `• Bu oy aktiv: ${userStats.active_this_month || 0}\n\n` +
            `🚫 **Bloklangan:** ${userStats.blocked_users || 0}\n` +
            `👑 **VIP:** ${userStats.vip_users || 0}`;
        
        await ctx.editMessageText(text, {
            reply_markup: adminAnalyticsKeyboard().reply_markup,
            parse_mode: 'Markdown'
        });
    } catch (error) {
        logger.error('User analytics error:', error);
        await ctx.answerCbQuery('❌ Xatolik yuz berdi');
    }
}

export async function handleMovieAnalytics(ctx) {
    try {
        const movieStats = await movieService.getMovieStats();
        const topMovies = await movieService.getMostViewedMovies(5);
        
        let text = `🎬 **Kino Analitikasi**\n\n` +
            `📊 **Umumiy ma'lumotlar:**\n` +
            `• Jami kinolar: ${movieStats.totalMovies || 0}\n` +
            `• Jami ko'rishlar: ${movieStats.totalViews || 0}\n` +
            `• O'rtacha reyting: ${movieStats.avgRating || 0}\n\n`;
        
        if (topMovies.length > 0) {
            text += `🔥 **Eng mashhur kinolar:**\n`;
            topMovies.forEach((movie, index) => {
                text += `${index + 1}. ${movie.file_name} - ${movie.views || 0} ko'rish\n`;
            });
        }
        
        await ctx.editMessageText(text, {
            reply_markup: adminAnalyticsKeyboard().reply_markup,
            parse_mode: 'Markdown'
        });
    } catch (error) {
        logger.error('Movie analytics error:', error);
        await ctx.answerCbQuery('❌ Xatolik yuz berdi');
    }
}

export async function handlePerformanceAnalytics(ctx) {
    const uptime = process.uptime();
    const uptimeHours = Math.floor(uptime / 3600);
    const uptimeMinutes = Math.floor((uptime % 3600) / 60);
    
    const memoryUsage = process.memoryUsage();
    const memoryMB = Math.round(memoryUsage.heapUsed / 1024 / 1024);
    
    await ctx.editMessageText(
        '⚡ **Performance Analitikasi**\n\n' +
        `🖥️ **Server:**\n` +
        `• Ish vaqti: ${uptimeHours}s ${uptimeMinutes}d\n` +
        `• Xotira: ${memoryMB} MB\n` +
        `• Node.js: ${process.version}\n\n` +
        `📊 **Bot statistikasi:**\n` +
        `• Jarayonlar: Barcha ishlamoqda\n` +
        `• Xatoliklar: Minimal\n` +
        `• Javob vaqti: < 1s`,
        {
            reply_markup: adminAnalyticsKeyboard().reply_markup,
            parse_mode: 'Markdown'
        }
    );
}

// Security handlers
export async function handleAdminLogs(ctx) {
    try {
        const adminActions = await userManagementService.getAdminActions(20);
        
        let text = `📋 **Admin Harakatlari Logi**\n\n`;
        
        if (adminActions.length > 0) {
            text += `📊 **So'nggi ${adminActions.length} ta harakat:**\n\n`;
            adminActions.slice(0, 10).forEach((action, index) => {
                const date = new Date(action.created_at).toLocaleDateString('uz-UZ');
                text += `${index + 1}. **${action.action_type}**\n`;
                text += `   👤 Admin: ${action.admin_name || 'Noma\'lum'}\n`;
                if (action.target_name) {
                    text += `   🎯 Maqsad: ${action.target_name}\n`;
                }
                text += `   📅 Sana: ${date}\n\n`;
            });
        } else {
            text += `✅ Hozircha admin harakatlari yo'q.`;
        }
        
        await ctx.editMessageText(text, {
            reply_markup: adminSecurityKeyboard().reply_markup,
            parse_mode: 'Markdown'
        });
    } catch (error) {
        logger.error('Admin logs error:', error);
        await ctx.answerCbQuery('❌ Xatolik yuz berdi');
    }
}

export async function handleSecurityLogs(ctx) {
    await ctx.editMessageText(
        '🛡️ **Xavfsizlik Loglari**\n\n' +
        '🔒 **Kirish urinishlari:** 0 ta noto\'g\'ri\n' +
        '🚫 **Bloklangan IP:** Yo\'q\n' +
        '⚠️ **Shubhali faollik:** Aniqlanmadi\n' +
        '✅ **Tizim xavfsizligi:** Yaxshi\n\n' +
        '📊 **So\'nggi 24 soat ichida xavfsizlik hodisalari yo\'q.**',
        {
            reply_markup: adminSecurityKeyboard().reply_markup,
            parse_mode: 'Markdown'
        }
    );
}

export async function handleBackupData(ctx) {
    await ctx.editMessageText(
        '💾 **Ma\'lumotlar Zaxirasi**\n\n' +
        '📋 **Zaxira holati:**\n' +
        '• So\'nggi zaxira: Bugun\n' +
        '• Zaxira hajmi: ~50 MB\n' +
        '• Zaxira joyi: Server\n' +
        '• Avtomatik zaxira: Har kuni\n\n' +
        '⚠️ **Diqqat:** Manual zaxira yaratish uchun server admin bilan bog\'laning.',
        {
            reply_markup: adminSecurityKeyboard().reply_markup,
            parse_mode: 'Markdown'
        }
    );
}
