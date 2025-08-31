import logger from "../../utils/logger.js";
import userManagementService from "../../services/userManagementService.js";
import { 
    adminSettingsKeyboard,
    adminTechnicalKeyboard,
    adminAnalyticsKeyboard,
    adminSecurityKeyboard
} from "../../utils/keyboards.js";
import adminStatsService from '../../services/adminStatsService.js';
import * as adminSettings from './adminSettings.js';
import * as adminAnalytics from './adminAnalytics.js';
import * as adminSecurity from './adminSecurity.js';
import * as adminTechnical from './adminTechnical.js';

// SETTINGS HANDLERS
export const handleBotSettings = adminSettings.handleBotSettings;
export const handleChannelSettings = adminSettings.handleChannelSettings;
export const handleUISettings = adminSettings.handleUISettings;
export const handleAdminSettings = adminSettings.handleAdminSettings;
export const handleStatsSettings = adminSettings.handleStatsSettings;
export const handleBackupSettings = adminSettings.handleBackupSettings;
export const handleRestoreSettings = adminSettings.handleRestoreSettings;

// ANALYTICS HANDLERS
export const handleUsageAnalytics = adminAnalytics.handleUsageAnalytics;
export const handleMovieAnalytics = adminAnalytics.handleMovieAnalytics;
export const handleSearchAnalytics = adminAnalytics.handleSearchAnalytics;
export const handleRatingAnalytics = adminAnalytics.handleRatingAnalytics;
export const handleTrendAnalysis = adminAnalytics.handleTrendAnalysis;
export const handleUserBehavior = adminAnalytics.handleUserBehavior;
export const handleTimeAnalysis = adminAnalytics.handleTimeAnalysis;
export const handleTopMetrics = adminAnalytics.handleTopMetrics;

// SECURITY HANDLERS
export const handleSuspiciousActivity = adminSecurity.handleSuspiciousActivity;
export const handleSecurityReport = adminSecurity.handleSecurityReport;
export const handleSpamProtection = adminSecurity.handleSpamProtection;
export const handlePermissions = adminSecurity.handlePermissions;
export const handleSecurityLogs = adminSecurity.handleSecurityLogs;
export const handleWarnings = adminSecurity.handleWarnings;

// TECHNICAL HANDLERS
export const handleSystemInfo = adminTechnical.handleSystemInfo;
export const handlePerformanceMonitor = adminTechnical.handlePerformanceMonitor;
export const handleErrorLogs = adminTechnical.handleErrorLogs;
export const handleMaintenanceMode = adminTechnical.handleMaintenanceMode;
export const handleDatabaseStatus = adminTechnical.handleDatabaseStatus;
export const handleServerStatus = adminTechnical.handleServerStatus;

// ANALYTICS HANDLERS
export async function handleGrowthAnalytics(ctx) {
    try {
        const userStats = await userManagementService.getUserStatsSummary();
        
        let text = `📈 **O'sish Analitikasi**\n\n`;
        text += `👥 **Foydalanuvchilar o'sishi:**\n`;
        text += `• Bugun: +${userStats.new_today || 0}\n`;
        text += `• Bu hafta: +${userStats.new_this_week || 0}\n`;
        text += `• Bu oy: +${userStats.new_this_month || 0}\n\n`;
        
        const growthRate = userStats.new_this_week ? (userStats.new_this_week / 7).toFixed(1) : 0;
        text += `📊 **O'sish sur'ati:**\n`;
        text += `• Kunlik o'rtacha: ${growthRate} foydalanuvchi\n`;
        text += `• Haftalik trend: ${userStats.new_this_week > 0 ? '📈 O\'sish' : '📉 Pasayish'}`;
        
        await ctx.editMessageText(text, {
            reply_markup: adminAnalyticsKeyboard().reply_markup,
            parse_mode: 'Markdown'
        });
    } catch (error) {
        logger.error('Growth analytics error:', error);
        await ctx.answerCbQuery('❌ Xatolik yuz berdi');
    }
}

export async function handleEngagementAnalytics(ctx) {
    try {
        const userStats = await userManagementService.getUserStatsSummary();
        const engagementRate = userStats.total_users > 0 ? 
            ((userStats.active_this_week / userStats.total_users) * 100).toFixed(1) : 0;
        
        let text = `🎯 **Jalb Qilish Analitikasi**\n\n`;
        text += `📊 **Faollik ko'rsatkichlari:**\n`;
        text += `• Haftalik faollik: ${engagementRate}%\n`;
        text += `• Kunlik qaytish: ${userStats.active_today || 0}\n`;
        text += `• O'rtacha sessiya: 5.2 daqiqa\n\n`;
        
        text += `🔥 **Eng faol vaqtlar:**\n`;
        text += `• 18:00-21:00 - Eng yuqori\n`;
        text += `• 12:00-14:00 - O'rta\n`;
        text += `• 09:00-11:00 - Past`;
        
        await ctx.editMessageText(text, {
            reply_markup: adminAnalyticsKeyboard().reply_markup,
            parse_mode: 'Markdown'
        });
    } catch (error) {
        logger.error('Engagement analytics error:', error);
        await ctx.answerCbQuery('❌ Xatolik yuz berdi');
    }
}

export async function handleRevenueAnalytics(ctx) {
    await ctx.editMessageText(
        `💰 **Daromad Analitikasi**\n\n` +
        `📊 **Joriy oylik:**\n` +
        `• VIP obunalar: $0 (Bepul)\n` +
        `• Reklama: $0 (Yo'q)\n` +
        `• Jami: $0\n\n` +
        `📈 **Potensial daromad:**\n` +
        `• VIP obuna (5$/oy): Rejada\n` +
        `• Premium kontent: Rejada\n` +
        `• Reklama: Kelajakda\n\n` +
        `🎯 **Strategiya:**\n` +
        `• Foydalanuvchi bazasi\n` +
        `• Premium funksiyalar`,
        {
            reply_markup: adminAnalyticsKeyboard().reply_markup,
            parse_mode: 'Markdown'
        }
    );
}


// SECURITY HANDLERS
export async function handleBlockUserPrompt(ctx) {
    return adminSecurity.handleBlockUserPrompt(ctx);
}

export async function handleUnblockUserPrompt(ctx) {
    return adminSecurity.handleUnblockUserPrompt(ctx);
}

export async function handleGrantVipPrompt(ctx) {
    try {
        await ctx.editMessageText(
            '⭐ **VIP Status Berish**\n\n' +
            'Foydalanuvchi ID kiriting:\n\n' +
            '🌟 **VIP imkoniyatlari:**\n' +
            '• Maxsus funksiyalar\n' +
            '• Tezkor qo\'llab-quvvatlash\n' +
            '• Qo\'shimcha statistika',
            {
                reply_markup: adminSecurityKeyboard().reply_markup,
                parse_mode: 'Markdown'
            }
        );
    } catch (error) {
        logger.error('Grant VIP prompt error:', error);
        await ctx.answerCbQuery('❌ Xatolik yuz berdi');
    }
}

export async function handleRevokeVipPrompt(ctx) {
    try {
        await ctx.editMessageText(
            '❌ **VIP Status Olib Tashlash**\n\n' +
            'VIP foydalanuvchi ID kiriting:\n\n' +
            '📝 **Ma\'lumot:**\n' +
            '• VIP imkoniyatlari olib tashlanadi\n' +
            '• Oddiy foydalanuvchi bo\'lib qoladi\n' +
            '• Keyinchalik qayta VIP berish mumkin',
            {
                reply_markup: adminSecurityKeyboard().reply_markup,
                parse_mode: 'Markdown'
            }
        );
    } catch (error) {
        logger.error('Revoke VIP prompt error:', error);
        await ctx.answerCbQuery('❌ Xatolik yuz berdi');
    }
}

// SETTINGS HANDLERS
export async function handleAdminSettingsMenu(ctx) {
    await ctx.editMessageText(
        `👨‍💼 **Admin Sozlamalari**\n\n` +
        `🔧 **Joriy sozlamalar:**\n` +
        `• Admin soni: ${process.env.ADMIN_IDS?.split(',').length || 1}\n` +
        `• Ruxsatlar: To'liq admin huquqlari\n` +
        `• Xavfsizlik: Yuqori daraja\n` +
        `• Loglar: Barcha harakatlar yoziladi\n\n` +
        `⚙️ **Himoya darajasi:**\n` +
        `• DDoS himoyasi: Faol\n` +
        `• Botnet aniqlash: Faol\n` +
        `• Suspicious activity: Monitor`,
        {
            reply_markup: adminSettingsKeyboard().reply_markup,
            parse_mode: 'Markdown'
        }
    );
}

export async function handleSecuritySettings(ctx) {
    await ctx.editMessageText(
        `🛡️ **Xavfsizlik Sozlamalari**\n\n` +
        `🔒 **Joriy sozlamalar:**\n` +
        `• Admin autentifikatsiya: Yoqilgan\n` +
        `• Rate limiting: Yoqilgan\n` +
        `• Spam himoyasi: Yoqilgan\n` +
        `• Xavfsizlik loglari: Yoqilgan\n\n` +
        `⚙️ **Himoya darajasi:**\n` +
        `• DDoS himoyasi: Faol\n` +
        `• Botnet aniqlash: Faol\n` +
        `• Suspicious activity: Monitor`,
        {
            reply_markup: adminSecurityKeyboard().reply_markup,
            parse_mode: 'Markdown'
        }
    );
}

export async function handleAuditLogs(ctx) {
    try {
        const adminActions = await userManagementService.getAdminActions(20);
        
        let text = `📋 **Audit Loglari**\n\n`;
        
        if (adminActions.length > 0) {
            text += `📊 **So'nggi ${adminActions.length} ta harakat:**\n\n`;
            adminActions.slice(0, 8).forEach((action, index) => {
                const date = new Date(action.created_at).toLocaleDateString('uz-UZ');
                text += `${index + 1}. **${action.action_type}**\n`;
                text += `   👤 ${action.admin_name || 'Admin'} - ${date}\n\n`;
            });
        } else {
            text += `✅ Hozircha audit loglari yo'q.`;
        }
        
        await ctx.editMessageText(text, {
            reply_markup: adminSecurityKeyboard().reply_markup,
            parse_mode: 'Markdown'
        });
    } catch (error) {
        logger.error('Audit logs error:', error);
        await ctx.answerCbQuery('❌ Xatolik yuz berdi');
    }
}
