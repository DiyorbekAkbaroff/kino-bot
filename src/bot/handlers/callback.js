import logger from "../../utils/logger.js";
import movieService from "../../services/movieService.js";
import userService from "../../services/userService.js";
import favoriteService from "../../services/favoriteService.js";
import ratingService from "../../services/ratingService.js";
import adminStatsService from "../../services/adminStatsService.js";
import channelService from "../../services/channelService.js";
import env from "../../config/env.js";
import messages from "../../constants/messages.js";
import { 
    mainMenuKeyboard, 
    searchTypeKeyboard, 
    movieActionsKeyboard, 
    movieListKeyboard,
    channelKeyboard,
    adminMainKeyboard,
    adminMoviesKeyboard,
    adminUsersKeyboard,
    adminStatsKeyboard,
    adminMessagesKeyboard,
    adminSettingsKeyboard,
    adminTechnicalKeyboard,
    adminAnalyticsKeyboard,
    adminSecurityKeyboard
} from "../../utils/keyboards.js";

import {
    handleAddMoviePrompt,
    handleDeleteMoviePrompt,
    handleEditMoviePrompt,
    handleSearchMoviePrompt,
    handleBlockedUsers,
    handleVipUsers,
    handleUserSearchPrompt,
    handleBroadcastPrompt,
    handleSendMessagePrompt,
    handleBotSettings
} from './callbackExtensions.js';

import * as callbackComplete from './callbackComplete.js';
import * as adminComplete from './adminComplete.js';
import * as adminExtended from './adminExtended.js';

export default async (ctx) => {
    try {
        const callbackData = ctx.callbackQuery?.data;
        const userId = ctx.from?.id;

        if (!callbackData) {
            logger.warn('Empty callback data');
            await ctx.answerCbQuery('❌ Noma\'lum buyruq');
            return;
        }

        // Top-level routing by patterns
        if (callbackData === 'back_main') {
            await handleBackToMain(ctx);
            return;
        }

        if (callbackData === 'search') {
            await handleSearch(ctx);
            return;
        }

        if (callbackData === 'random_movie') {
            await handleRandomMovie(ctx);
            return;
        }

        if (callbackData === 'top_movies') {
            await handleTopMovies(ctx);
            return;
        }

        if (callbackData === 'new_movies') {
            await handleNewMovies(ctx);
            return;
        }

        if (callbackData === 'favorites') {
            await handleFavorites(ctx, userId);
            return;
        }

        if (callbackData === 'stats') {
            await handleStats(ctx);
            return;
        }

        if (callbackData === 'help') {
            await handleHelp(ctx);
            return;
        }

        if (callbackData === 'check_subscription') {
            await handleCheckSubscription(ctx, userId);
            return;
        }

        if (callbackData === 'admin_main') {
            await handleAdminMain(ctx, userId);
            return;
        }

        if (callbackData.startsWith('admin_')) {
            await handleAdminAction(ctx, callbackData, userId);
            return;
        }

        if (callbackData.startsWith('movie_')) {
            await handleMovieSelect(ctx, callbackData);
            return;
        }

        if (callbackData.startsWith('rate_')) {
            await handleRating(ctx, callbackData, userId);
            return;
        }

        if (callbackData.startsWith('fav_add_')) {
            await handleAddFavorite(ctx, callbackData, userId);
            return;
        }

        if (callbackData.startsWith('fav_remove_')) {
            await handleRemoveFavorite(ctx, callbackData, userId);
            return;
        }

        if (callbackData.startsWith('share_')) {
            await handleShare(ctx, callbackData);
            return;
        }

        if (callbackData.startsWith('comment_')) {
            await handleComment(ctx, callbackData);
            return;
        }

        if (callbackData.startsWith('searchtype_')) {
            await handleSearchType(ctx, callbackData);
            return;
        }

        if (callbackData.startsWith('page_')) {
            await handlePagination(ctx, callbackData);
            return;
        }

        // Unknown callback
        logger.warn(`Unknown callback query: ${callbackData}`);
        await ctx.answerCbQuery('❌ Noma\'lum buyruq');
    } catch (error) {
        logger.error('Callback handler error:', error);
        try { await ctx.answerCbQuery('❌ Xatolik yuz berdi'); } catch (e) { /* ignore */ }
    }
};

async function handleBackToMain(ctx) {
    try {
        await ctx.editMessageText(messages.START, {
            reply_markup: mainMenuKeyboard().reply_markup
        });
    } catch (error) {
        await ctx.reply(messages.START, {
            reply_markup: mainMenuKeyboard().reply_markup
        });
    }
}

async function handleSearch(ctx) {
    await ctx.editMessageText(
        '🔍 Qidirish turini tanlang:\n\nQanday usul bilan kino qidirishni xohlaysiz?',
        {
            reply_markup: searchTypeKeyboard().reply_markup
        }
    );
}

async function handleRandomMovie(ctx) {
    const movie = await movieService.getRandomMovie();
    
    if (!movie) {
        await ctx.editMessageText('❌ Hozircha kinolar mavjud emas', {
            reply_markup: mainMenuKeyboard().reply_markup
        });
        return;
    }
    
    const isFavorite = await favoriteService.isFavorite(ctx.from.id, movie.code);
    const avgRating = await ratingService.getAverageRating(movie.code);
    
    const caption = formatMovieCaption(movie, avgRating);
    
    await ctx.deleteMessage();
    await ctx.replyWithVideo(movie.file_id, {
        caption,
        reply_markup: movieActionsKeyboard(movie.code, isFavorite).reply_markup,
        parse_mode: 'Markdown'
    });
}

async function handleTopMovies(ctx) {
    const movies = await movieService.getTopRatedMovies();
    
    if (movies.length === 0) {
        await ctx.deleteMessage();
        await ctx.reply('❌ Hozircha reytingli kinolar yo\'q', {
            reply_markup: mainMenuKeyboard().reply_markup
        });
        return;
    }
    
    await ctx.deleteMessage();
    await ctx.reply('🔥 **TOP reytingli kinolar:**', {
        reply_markup: movieListKeyboard(movies).reply_markup,
        parse_mode: 'Markdown'
    });
}


async function handleNewMovies(ctx) {
    const movies = await movieService.getLatestMovies();
    
    if (movies.length === 0) {
        await ctx.editMessageText('❌ Yangi kinolar mavjud emas', {
            reply_markup: mainMenuKeyboard().reply_markup
        });
        return;
    }
    
    await ctx.editMessageText('🆕 **Yangi qo\'shilgan kinolar:**', {
        reply_markup: movieListKeyboard(movies).reply_markup,
        parse_mode: 'Markdown'
    });
}

async function handleFavorites(ctx, userId) {
    const favorites = await favoriteService.getUserFavorites(userId);
    
    if (favorites.length === 0) {
        await ctx.editMessageText('❤️ Sevimlilar ro\'yxati bo\'sh\n\nKinolarni ko\'rib, ❤️ tugmasini bosing', {
            reply_markup: mainMenuKeyboard().reply_markup
        });
        return;
    }
    
    await ctx.editMessageText('❤️ **Sizning sevimli kinolaringiz:**', {
        reply_markup: movieListKeyboard(favorites).reply_markup,
        parse_mode: 'Markdown'
    });
}

async function handleStats(ctx) {
    const stats = await movieService.getStats();
    const userCount = await userService.countUsers();
    
    const statsText = `📊 **Bot Statistikasi:**\n\n` +
        `👥 Foydalanuvchilar: Admin uchun\n` +
        `🎬 Jami kinolar: ${stats.totalMovies}\n` +
        `⭐ O'rtacha reyting: ${stats.avgRating || 0}\n` +
        `🔥 Eng mashhur: ${stats.mostPopular?.file_name || 'Mavjud emas'}`;
    
    await ctx.editMessageText(statsText, {
        reply_markup: mainMenuKeyboard().reply_markup,
        parse_mode: 'Markdown'
    });
}

async function handleHelp(ctx) {
    await ctx.editMessageText(messages.HELP, {
        reply_markup: mainMenuKeyboard().reply_markup,
        parse_mode: 'Markdown'
    });
}

async function handleMovieSelect(ctx, callbackData) {
    const movieCode = callbackData.split('_')[1];
    const movie = await movieService.getMovieByCode(movieCode);
    
    if (!movie) {
        await ctx.answerCbQuery('❌ Kino topilmadi');
        return;
    }
    
    const isFavorite = await favoriteService.isFavorite(ctx.from.id, movieCode);
    const avgRating = await ratingService.getAverageRating(movieCode);
    
    const caption = formatMovieCaption(movie, avgRating);
    
    await ctx.deleteMessage();
    await ctx.replyWithVideo(movie.file_id, {
        caption,
        reply_markup: movieActionsKeyboard(movieCode, isFavorite).reply_markup,
        parse_mode: 'Markdown'
    });
}

async function handleRating(ctx, callbackData, userId) {
    const [, movieCode, rating] = callbackData.split('_');
    
    await ratingService.addRating(userId, movieCode, parseInt(rating));
    await ctx.answerCbQuery(`⭐ ${rating} baho berildi!`);
    
    // Update the message with new average rating
    const movie = await movieService.getMovieByCode(movieCode);
    const avgRating = await ratingService.getAverageRating(movieCode);
    const isFavorite = await favoriteService.isFavorite(userId, movieCode);
    
    const caption = formatMovieCaption(movie, avgRating);
    
    await ctx.editMessageCaption(caption, {
        reply_markup: movieActionsKeyboard(movieCode, isFavorite).reply_markup,
        parse_mode: 'Markdown'
    });
}

async function handleAddFavorite(ctx, callbackData, userId) {
    const movieCode = callbackData.split('_')[2];
    
    await favoriteService.addFavorite(userId, movieCode);
    await ctx.answerCbQuery(messages.FAVORITE_ADDED);
    
    const movie = await movieService.getMovieByCode(movieCode);
    const avgRating = await ratingService.getAverageRating(movieCode);
    
    await ctx.editMessageReplyMarkup({
        reply_markup: movieActionsKeyboard(movieCode, true).reply_markup
    });
}

async function handleRemoveFavorite(ctx, callbackData, userId) {
    const movieCode = callbackData.split('_')[2];
    
    await favoriteService.removeFavorite(userId, movieCode);
    await ctx.answerCbQuery(messages.FAVORITE_REMOVED);

    await ctx.editMessageReplyMarkup({
        reply_markup: movieActionsKeyboard(movieCode, false).reply_markup
    });
}

async function handleShare(ctx, callbackData) {
    const movieCode = callbackData.split('_')[1];
    const movie = await movieService.getMovieByCode(movieCode);
    
    const shareText = `🎬 ${movie.file_name}\n\n` +
        `📱 Botdan ko'rish uchun: @${ctx.botInfo.username}\n` +
        `🔢 Kino kodi: ${movieCode}`;
    
    await ctx.answerCbQuery('📤 Ulashish uchun matn tayyor!');
    await ctx.reply(shareText);
}

async function handleComment(ctx, callbackData) {
    const movieCode = callbackData.split('_')[1];
    const movie = await movieService.getMovieByCode(movieCode);
    
    await ctx.answerCbQuery('💬 Izoh qoldirish funksiyasi tez orada qo\'shiladi!');
    
    // For now, show a simple message
    await ctx.reply(
        `💬 "${movie.file_name}" kinosiga izoh qoldirish\n\n` +
        `Bu funksiya hozirda ishlab chiqilmoqda. Tez orada qo'shiladi!`,
        {
            reply_markup: {
                inline_keyboard: [[
                    { text: '🔙 Bosh menyu', callback_data: 'back_main' }
                ]]
            }
        }
    );
}

async function handleCheckSubscription(ctx, userId) {
    const isMember = await channelService.checkUser(userId);
    
    if (isMember) {
        await ctx.editMessageText(messages.CHANNEL_JOINED, {
            reply_markup: mainMenuKeyboard().reply_markup
        });
    } else {
        await ctx.answerCbQuery('❌ Hali ham obuna bo\'lmadingiz!');
    }
}

async function handleAdminMain(ctx, userId) {
    // Check if user is admin
    if (!env.ADMIN_IDS.includes(userId.toString())) {
        await ctx.answerCbQuery(messages.NO_ACCESS);
        return;
    }
    
    await ctx.editMessageText(
        '👨‍💼 **Admin Panel**\n\nXush kelibsiz! Quyidagi bo\'limlardan birini tanlang:',
        {
            reply_markup: adminMainKeyboard().reply_markup,
            parse_mode: 'Markdown'
        }
    );
}

async function handleAdminAction(ctx, callbackData, userId) {
    // Check if user is admin
    if (!env.ADMIN_IDS.includes(userId.toString())) {
        await ctx.answerCbQuery(messages.NO_ACCESS);
        return;
    }
    
    const action = callbackData.replace('admin_', '');
    
    switch (action) {
        // Admin main sections
        case 'movies':
            await handleAdminMovies(ctx);
            break;
        case 'users':
            await handleAdminUsers(ctx);
            break;
        case 'stats':
            await handleAdminStatsMenu(ctx);
            break;
        case 'messages':
            await handleAdminMessages(ctx);
            break;
        case 'settings':
            await handleAdminSettings(ctx);
            break;
        case 'technical':
            await handleAdminTechnical(ctx);
            break;
        case 'analytics':
            await handleAdminAnalytics(ctx);
            break;
        case 'security':
            await handleAdminSecurity(ctx);
            break;
            
        // Statistics submenu
        case 'general_stats':
            await handleGeneralStats(ctx);
            break;
        case 'detailed_user_stats':
            await handleDetailedUserStats(ctx);
            break;
        case 'detailed_movie_stats':
            await handleDetailedMovieStats(ctx);
            break;
        case 'rating_stats':
            await handleRatingStats(ctx);
            break;
        case 'favorites_stats':
            await adminExtended.handleFavoritesStats(ctx);
            break;
        case 'search_stats':
            await handleSearchStats(ctx);
            break;
        case 'daily_report':
            await handleDailyReport(ctx);
            break;
        case 'weekly_report':
            await handleWeeklyReport(ctx);
            break;
            
        // User management
        case 'active_users':
            await handleActiveUsers(ctx);
            break;
        case 'inactive_users':
            await handleInactiveUsers(ctx);
            break;
        case 'new_users':
            await handleNewUsers(ctx);
            break;
            
        // Movie management
        case 'movie_stats':
            await callbackComplete.handleMovieStats(ctx);
            break;
        case 'most_viewed':
            await callbackComplete.handleMostViewedMovies(ctx);
            break;
            
        // Technical
        case 'server_status':
            await handleServerStatus(ctx);
            break;
        case 'database_status':
            await handleDatabaseStatus(ctx);
            break;
        case 'admin_system_check':
        case 'system_check':
            await adminExtended.handleSystemInfo(ctx);
            break;
        case 'admin_performance':
        case 'performance':
            await adminExtended.handlePerformanceMonitor(ctx);
            break;
        case 'admin_debug':
        case 'debug':
            await adminExtended.handleSystemInfo(ctx);
            break;
        case 'admin_cleanup':
        case 'cleanup':
            await adminExtended.handleMaintenanceMode(ctx);
            break;
            
        // Movie management actions
        case 'channel_upload':
        case 'admin_channel_upload':
            await adminComplete.handleChannelUpload(ctx);
            break;
        case 'add_movie':
        case 'admin_add_movie':
            await handleAddMoviePrompt(ctx);
            break;
        case 'delete_movie':
        case 'admin_delete_movie':
            await handleDeleteMoviePrompt(ctx);
            break;
        case 'edit_movie':
        case 'admin_edit_movie':
            await handleEditMoviePrompt(ctx);
            break;
        case 'search_movie':
        case 'admin_search_movie':
            await handleSearchMoviePrompt(ctx);
            break;
        case 'list_movies':
        case 'admin_list_movies':
            await adminComplete.handleListMovies(ctx);
            break;
        case 'genres':
        case 'admin_genres':
            await adminComplete.handleGenreManagement(ctx);
            break;
        case 'by_year':
        case 'admin_by_year':
            await adminComplete.handleMoviesByYear(ctx);
            break;
        case 'admin_movie_stats':
            await callbackComplete.handleMovieStats(ctx);
            break;
            
        // User management actions
        case 'blocked_users':
            await handleBlockedUsers(ctx);
            break;
        case 'vip_users':
            await handleVipUsers(ctx);
            break;
        case 'user_search':
            await handleUserSearchPrompt(ctx);
            break;
        case 'all_users':
            await adminComplete.handleAllUsers(ctx);
            break;
        case 'user_stats':
            await adminComplete.handleUserStatsDetailed(ctx);
            break;
        case 'search_user':
            await handleUserSearchPrompt(ctx);
            break;
            
        // Message management
        case 'broadcast_all':
        case 'admin_broadcast_all':
            await handleBroadcastPrompt(ctx, 'all');
            break;
        case 'broadcast_active':
        case 'message_active':
        case 'admin_broadcast_active':
            await handleBroadcastPrompt(ctx, 'active');
            break;
        case 'broadcast_vip':
        case 'admin_broadcast_vip':
            await handleBroadcastPrompt(ctx, 'vip');
            break;
        case 'message_new':
        case 'admin_broadcast_new':
            await handleBroadcastPrompt(ctx, 'new');
            break;
        case 'targeted_message':
        case 'send_message':
        case 'admin_targeted_message':
            await handleSendMessagePrompt(ctx);
            break;
        case 'message_templates':
            await adminComplete.handleMessageTemplates(ctx);
            break;
        case 'scheduled_message':
            await adminComplete.handleScheduledMessage(ctx);
            break;
        case 'message_stats':
            await adminComplete.handleMessageStats(ctx);
            break;
        case 'message_history':
            await adminComplete.handleMessageHistory(ctx);
            break;
            
        // Settings
        case 'bot_settings':
            await handleBotSettings(ctx);
            break;
        case 'channel_settings':
            await handleChannelSettings(ctx);
            break;
        case 'admin_settings':
            await adminExtended.handleAdminSettingsMenu(ctx);
            break;
        case 'notification_settings':
            await adminExtended.handleNotificationSettings(ctx);
            break;
        case 'backup_settings':
            await adminExtended.handleBackupSettings(ctx);
            break;
        case 'language_settings':
            await adminExtended.handleLanguageSettings(ctx);
            break;
            
        // Analytics
        case 'user_analytics':
        case 'usage_analytics':
            await adminExtended.handleGrowthAnalytics(ctx);
            break;
        case 'movie_analytics':
        case 'content_analytics':
            await adminExtended.handleEngagementAnalytics(ctx);
            break;
        case 'performance_analytics':
        case 'system_analytics':
            await adminExtended.handleRevenueAnalytics(ctx);
            break;
        case 'growth_analytics':
            await adminExtended.handleGrowthAnalytics(ctx);
            break;
        case 'engagement_analytics':
            await adminExtended.handleEngagementAnalytics(ctx);
            break;
        case 'revenue_analytics':
            await adminExtended.handleRevenueAnalytics(ctx);
            break;
            
        // Security
        case 'admin_logs':
        case 'logs':
            await adminExtended.handleAuditLogs(ctx);
            break;
        case 'admin_database_status':
        case 'database_status':
            await handleDatabaseStatus(ctx);
            break;
        case 'admin_cleanup':
            await adminExtended.handleMaintenanceMode(ctx);
            break;
        case 'admin_restart':
        case 'restart':
            await adminExtended.handleSystemInfo(ctx);
            break;
        case 'admin_server_status':
        case 'server_status':
            await adminExtended.handleSystemInfo(ctx);
            break;
        case 'admin_main':
            await handleAdminMain(ctx, userId);
            break;
        case 'security_logs':
            await adminExtended.handleSecuritySettings(ctx);
            break;
        case 'backup_data':
            await adminExtended.handleBackupSettings(ctx);
            break;
        case 'block_user':
            await adminExtended.handleBlockUserPrompt(ctx);
            break;
        case 'unblock_user':
            await adminExtended.handleUnblockUserPrompt(ctx);
            break;
        case 'grant_vip':
            await adminExtended.handleGrantVipPrompt(ctx);
            break;
        case 'revoke_vip':
            await adminExtended.handleRevokeVipPrompt(ctx);
            break;
        case 'admin_inactive_stats':
            await handleInactiveUserStats(ctx);
            break;
        case 'daily_report':
            await handleDailyReport(ctx);
            break;
        case 'channel_settings':
        case 'admin_channel_settings':
            await adminExtended.handleChannelSettings(ctx);
            break;
        
        // Channel management inline handlers
        case 'add_channel':
            const { handleAddChannelInline } = await import('./channelInlineHandlers.js');
            await handleAddChannelInline(ctx);
            break;
        case 'remove_channel':
            const { handleRemoveChannelInline } = await import('./channelInlineHandlers.js');
            await handleRemoveChannelInline(ctx);
            break;
        case 'toggle_subscription':
            const { handleToggleSubscriptionInline } = await import('./channelInlineHandlers.js');
            await handleToggleSubscriptionInline(ctx);
            break;
        case 'list_channels':
            const { handleListChannelsInline } = await import('./channelInlineHandlers.js');
            await handleListChannelsInline(ctx);
            break;
        case 'admin_ui_settings':
        case 'ui_settings':
            await adminExtended.handleUISettings(ctx);
            break;
        case 'admin_bot_settings':
        case 'bot_settings':
            await adminExtended.handleBotSettings(ctx);
            break;
        case 'admin_admin_settings':
        case 'admin_settings_menu':
            await adminExtended.handleAdminSettings(ctx);
            break;
        case 'admin_security_settings':
        case 'security_settings':
            await adminExtended.handleSecuritySettings(ctx);
            break;
        case 'admin_stats_settings':
        case 'stats_settings':
            await adminExtended.handleStatsSettings(ctx);
            break;
        case 'admin_backup':
        case 'backup':
            await adminExtended.handleBackupSettings(ctx);
            break;
        case 'admin_restore':
        case 'restore':
            await adminExtended.handleRestoreSettings(ctx);
            break;
        case 'admin_top_metrics':
        case 'top_metrics':
            await adminExtended.handleTopMetrics(ctx);
            break;
        case 'admin_user_behavior':
        case 'user_behavior':
            await adminExtended.handleUserBehavior(ctx);
            break;
        case 'admin_usage_analytics':
        case 'usage_analytics':
            await adminExtended.handleUsageAnalytics(ctx);
            break;
        case 'admin_movie_analytics':
        case 'movie_analytics':
            await adminExtended.handleMovieAnalytics(ctx);
            break;
        case 'admin_search_analytics':
        case 'search_analytics':
            await adminExtended.handleSearchAnalytics(ctx);
            break;
        case 'admin_rating_analytics':
        case 'rating_analytics':
            await adminExtended.handleRatingAnalytics(ctx);
            break;
        case 'admin_trend_analysis':
        case 'trend_analysis':
            await adminExtended.handleTrendAnalysis(ctx);
            break;
        case 'admin_time_analysis':
        case 'time_analysis':
            await adminExtended.handleTimeAnalysis(ctx);
            break;
        case 'admin_block_user':
        case 'block_user_menu':
            await adminExtended.handleBlockUserPrompt(ctx);
            break;
        case 'admin_unblock_user':
        case 'unblock_user_menu':
            await adminExtended.handleUnblockUserPrompt(ctx);
            break;
        case 'admin_suspicious_activity':
        case 'suspicious_activity':
            await adminExtended.handleSuspiciousActivity(ctx);
            break;
        case 'admin_security_report':
        case 'security_report':
            await adminExtended.handleSecurityReport(ctx);
            break;
        case 'admin_spam_protection':
        case 'spam_protection':
            await adminExtended.handleSpamProtection(ctx);
            break;
        case 'admin_permissions':
        case 'permissions':
            await adminExtended.handlePermissions(ctx);
            break;
        case 'admin_security_logs':
        case 'security_logs_menu':
            await adminExtended.handleSecurityLogs(ctx);
            break;
        case 'admin_warnings':
        case 'warnings':
            await adminExtended.handleWarnings(ctx);
            break;
            
        default:
            // Handle back to main admin panel
            if (callbackData === 'back_admin' || callbackData === 'admin_main') {
                await handleAdminMain(ctx, userId);
            } else {
                logger.warn(`Unknown callback query: ${callbackData}`);
                await ctx.answerCbQuery('❌ Noma\'lum buyruq');
            }
            break;
    }
}

// Admin menu handlers
async function handleAdminMovies(ctx) {
    await ctx.editMessageText(
        '🎬 **Kino Boshqaruvi**\n\nKinolar bilan bog\'liq amallarni tanlang:',
        {
            reply_markup: adminMoviesKeyboard().reply_markup,
            parse_mode: 'Markdown'
        }
    );
}

async function handleAdminUsers(ctx) {
    await ctx.editMessageText(
        '👥 **Foydalanuvchi Boshqaruvi**\n\nFoydalanuvchilar bilan bog\'liq amallarni tanlang:',
        {
            reply_markup: adminUsersKeyboard().reply_markup,
            parse_mode: 'Markdown'
        }
    );
}

async function handleAdminStatsMenu(ctx) {
    await ctx.editMessageText(
        '📊 **Statistika Bo\'limi**\n\nQaysi statistikani ko\'rishni xohlaysiz?',
        {
            reply_markup: adminStatsKeyboard().reply_markup,
            parse_mode: 'Markdown'
        }
    );
}

async function handleAdminMessages(ctx) {
    await ctx.editMessageText(
        '📢 **Xabar Boshqaruvi**\n\nXabar yuborish va boshqarish amallarini tanlang:',
        {
            reply_markup: adminMessagesKeyboard().reply_markup,
            parse_mode: 'Markdown'
        }
    );
}

async function handleAdminSettings(ctx) {
    await ctx.editMessageText(
        '⚙️ **Sozlamalar**\n\nBot sozlamalarini boshqaring:',
        {
            reply_markup: adminSettingsKeyboard().reply_markup,
            parse_mode: 'Markdown'
        }
    );
}

async function handleAdminTechnical(ctx) {
    await ctx.editMessageText(
        '🔧 **Texnik Bo\'lim**\n\nTexnik ma\'lumotlar va boshqaruv:',
        {
            reply_markup: adminTechnicalKeyboard().reply_markup,
            parse_mode: 'Markdown'
        }
    );
}

async function handleAdminAnalytics(ctx) {
    await ctx.editMessageText(
        '📈 **Analitika Bo\'limi**\n\nBatafsil analitika va hisobotlar:',
        {
            reply_markup: adminAnalyticsKeyboard().reply_markup,
            parse_mode: 'Markdown'
        }
    );
}

async function handleAdminSecurity(ctx) {
    await ctx.editMessageText(
        '🛡️ **Xavfsizlik Bo\'limi**\n\nXavfsizlik va foydalanuvchi boshqaruvi:',
        {
            reply_markup: adminSecurityKeyboard().reply_markup,
            parse_mode: 'Markdown'
        }
    );
}

// Statistics handlers
async function handleGeneralStats(ctx) {
    const stats = await adminStatsService.getGeneralStats();
    const userActivity = await adminStatsService.getUserActivityStats();
    
    const statsText = `📊 **Umumiy Statistika**\n\n` +
        `👥 **Foydalanuvchilar:**\n` +
        `• Jami: ${stats.totalUsers}\n` +
        `• Bugun aktiv: ${userActivity.activeToday}\n` +
        `• Hafta aktiv: ${userActivity.activeThisWeek}\n` +
        `• Oy aktiv: ${userActivity.activeThisMonth}\n\n` +
        `🎬 **Kinolar:**\n` +
        `• Jami kinolar: ${stats.totalMovies}\n` +
        `• Jami ko\'rishlar: ${stats.totalViews}\n` +
        `• O\'rtacha reyting: ${stats.avgRating || 0}\n\n` +
        `📈 **Faollik:**\n` +
        `• Jami reytinglar: ${stats.totalRatings}\n` +
        `• Jami sevimlilar: ${stats.totalFavorites}\n` +
        `• Yangi foydalanuvchilar (hafta): ${userActivity.newUsersThisWeek}`;
    
    await ctx.editMessageText(statsText, {
        reply_markup: adminStatsKeyboard().reply_markup,
        parse_mode: 'Markdown'
    });
}

async function handleDetailedUserStats(ctx) {
    const userBehavior = await adminStatsService.getUserBehaviorStats();
    
    let statsText = `👥 **Batafsil Foydalanuvchi Statistikasi**\n\n`;
    
    if (userBehavior.mostActiveUsers && userBehavior.mostActiveUsers.length > 0) {
        statsText += `🔥 **Eng faol foydalanuvchilar:**\n`;
        userBehavior.mostActiveUsers.slice(0, 5).forEach((user, index) => {
            statsText += `${index + 1}. ${user.first_name || 'Noma\'lum'} - ${user.activity_count} faollik\n`;
        });
        statsText += '\n';
    }
    
    if (userBehavior.usersByFavorites && userBehavior.usersByFavorites.length > 0) {
        statsText += `❤️ **Eng ko\'p sevimli qo\'shganlar:**\n`;
        userBehavior.usersByFavorites.slice(0, 5).forEach((user, index) => {
            statsText += `${index + 1}. ${user.first_name || 'Noma\'lum'} - ${user.favorites_count} sevimli\n`;
        });
    }
    
    await ctx.editMessageText(statsText, {
        reply_markup: adminStatsKeyboard().reply_markup,
        parse_mode: 'Markdown'
    });
}

async function handleDetailedMovieStats(ctx) {
    const topMovies = await adminStatsService.getMostViewedMovies(10);
    const genreStats = await adminStatsService.getGenreStats();
    
    let statsText = `🎬 **Batafsil Kino Statistikasi**\n\n`;
    
    if (topMovies.length > 0) {
        statsText += `🔥 **Eng mashhur kinolar:**\n`;
        topMovies.slice(0, 5).forEach((movie, index) => {
            statsText += `${index + 1}. ${movie.file_name} - ${movie.views || 0} ko\'rish\n`;
        });
        statsText += '\n';
    }
    
    if (genreStats.length > 0) {
        statsText += `🎭 **Janr bo\'yicha:**\n`;
        genreStats.slice(0, 5).forEach((genre) => {
            statsText += `• ${genre.genre}: ${genre.movie_count} kino\n`;
        });
    }
    
    await ctx.editMessageText(statsText, {
        reply_markup: adminStatsKeyboard().reply_markup,
        parse_mode: 'Markdown'
    });
}

async function handleSearchStats(ctx) {
    const searchStats = await adminStatsService.getSearchStats();
    
    const statsText = `🔍 **Qidiruv Statistikasi**\n\n` +
        `📊 **Umumiy ma\'lumotlar:**\n` +
        `• Jami qidiruvlar: ${searchStats.totalSearches?.count || 0}\n` +
        `• Bugungi qidiruvlar: ${searchStats.searchesToday?.count || 0}\n` +
        `• Muvaffaqiyat darajasi: ${searchStats.searchSuccessRate?.success_rate || 0}%\n\n` +
        `🔥 **Mashhur qidiruv so\'zlari:**\n` +
        (searchStats.popularSearchTerms?.slice(0, 10).map((term, index) => 
            `${index + 1}. "${term.search_term}" - ${term.search_count} marta`
        ).join('\n') || 'Ma\'lumot yo\'q');
    
    await ctx.editMessageText(statsText, {
        reply_markup: adminStatsKeyboard().reply_markup,
        parse_mode: 'Markdown'
    });
}

async function handleWeeklyReport(ctx) {
    const report = await adminStatsService.getWeeklyReport();
    
    const reportText = `📊 **Haftalik Hisobot**\n\n` +
        `📅 Sana: ${new Date().toLocaleDateString('uz-UZ')}\n\n` +
        `👥 **Foydalanuvchilar:**\n` +
        `• Jami: ${report.general?.totalUsers || 0}\n` +
        `• Hafta aktiv: ${report.users?.activeThisWeek || 0}\n` +
        `• Yangi (hafta): ${report.users?.newUsersThisWeek || 0}\n\n` +
        `🎬 **Kinolar:**\n` +
        `• Jami: ${report.general?.totalMovies || 0}\n` +
        `• Jami ko\'rishlar: ${report.general?.totalViews || 0}\n\n` +
        `📈 **Faollik:**\n` +
        `• Reytinglar: ${report.general?.totalRatings || 0}\n` +
        `• Sevimlilar: ${report.general?.totalFavorites || 0}\n` +
        `• Qidiruvlar: ${report.search?.totalSearches?.count || 0}`;
    
    await ctx.editMessageText(reportText, {
        reply_markup: adminStatsKeyboard().reply_markup,
        parse_mode: 'Markdown'
    });
}

async function handleServerStatus(ctx) {
    const serverStatus = await adminStatsService.getServerStatus();
    
    const statusText = `🖥️ **Server Holati**\n\n` +
        `💾 **Xotira:**\n` +
        `• Ishlatilgan: ${serverStatus.memory?.used || 'N/A'}\n` +
        `• Jami: ${serverStatus.memory?.total || 'N/A'}\n\n` +
        `⏱️ **Ish vaqti:**\n` +
        `• ${serverStatus.uptime?.formatted || 'N/A'}\n\n` +
        `🔧 **Tizim:**\n` +
        `• Node.js: ${serverStatus.nodeVersion || 'N/A'}\n` +
        `• Platform: ${serverStatus.platform || 'N/A'}\n\n` +
        `🗄️ **Ma\'lumotlar bazasi:**\n` +
        `• Faol ulanishlar: ${serverStatus.database?.connections?.active_connections || 'N/A'}\n` +
        `• Hajmi: ${serverStatus.database?.dbSize?.size || 'N/A'}`;
    
    await ctx.editMessageText(statusText, {
        reply_markup: adminTechnicalKeyboard().reply_markup,
        parse_mode: 'Markdown'
    });
}

// Placeholder handlers for other functions
async function handleActiveUsers(ctx) {
    const userActivity = await adminStatsService.getUserActivityStats();
    
    const text = `🟢 **Aktiv Foydalanuvchilar**\n\n` +
        `• Bugun: ${userActivity.activeToday}\n` +
        `• Hafta: ${userActivity.activeThisWeek}\n` +
        `• Oy: ${userActivity.activeThisMonth}`;
    
    await ctx.editMessageText(text, {
        reply_markup: adminUsersKeyboard().reply_markup,
        parse_mode: 'Markdown'
    });
}

async function handleInactiveUsers(ctx) {
    try {
        const userManagementService = (await import("../../services/userManagementService.js")).default;
        const userStats = await userManagementService.getUserStatsSummary();
        
        let text = `😴 **Nofaol Foydalanuvchilar** (30+ kun)\n\n`;
        text += `📊 **Statistika:**\n`;
        text += `• Jami foydalanuvchilar: ${userStats.total_users || 0}\n`;
        text += `• Faol (bu oy): ${userStats.active_this_month || 0}\n`;
        text += `• Nofaol: ${(userStats.total_users || 0) - (userStats.active_this_month || 0)}\n\n`;
        text += `💡 **Nofaol foydalanuvchilar 30+ kun davomida botdan foydalanmagan.**`;
        
        await ctx.editMessageText(text, {
            reply_markup: adminUsersKeyboard().reply_markup,
            parse_mode: 'Markdown'
        });
    } catch (error) {
        logger.error('Handle inactive users error:', error);
        await ctx.answerCbQuery('❌ Xatolik yuz berdi');
    }
}

async function handleNewUsers(ctx) {
    const userActivity = await adminStatsService.getUserActivityStats();
    
    const text = `🆕 **Yangi Foydalanuvchilar**\n\n` +
        `• Bugun: ${userActivity.newUsersToday}\n` +
        `• Hafta: ${userActivity.newUsersThisWeek}`;
    
    await ctx.editMessageText(text, {
        reply_markup: adminUsersKeyboard().reply_markup,
        parse_mode: 'Markdown'
    });
}

async function handleRatingStats(ctx) {
    const topRated = await adminStatsService.getTopRatedMovies(10);
    
    let text = `⭐ **Reyting Statistikasi**\n\n`;
    
    if (topRated.length > 0) {
        text += `🏆 **Eng yuqori reytingli kinolar:**\n`;
        topRated.slice(0, 5).forEach((movie, index) => {
            text += `${index + 1}. ${movie.file_name} - ${movie.avg_rating} ⭐\n`;
        });
    } else {
        text += 'Hozircha reytingli kinolar yo\'q.';
    }
    
    await ctx.editMessageText(text, {
        reply_markup: adminStatsKeyboard().reply_markup,
        parse_mode: 'Markdown'
    });
}

async function handleDailyReport(ctx) {
    const dailyActivity = await adminStatsService.getDailyActivityStats(1);
    
    let text = `📅 **Kunlik Hisobot**\n\n`;
    
    if (dailyActivity.length > 0) {
        const today = dailyActivity[0];
        text += `📊 **Bugungi faollik:**\n` +
            `• Jami faollik: ${today.total_activities}\n` +
            `• Aktiv foydalanuvchilar: ${today.active_users}\n` +
            `• Kino ko\'rishlar: ${today.movie_views}\n` +
            `• Qidiruvlar: ${today.searches}\n` +
            `• Sevimlilar qo\'shildi: ${today.favorites_added}\n` +
            `• Reytinglar berildi: ${today.ratings_given}`;
    } else {
        text += 'Bugun hali faollik yo\'q.';
    }
    
    await ctx.editMessageText(text, {
        reply_markup: adminStatsKeyboard().reply_markup,
        parse_mode: 'Markdown'
    });
}

async function handleDatabaseStatus(ctx) {
    const dbStatus = await adminStatsService.getDatabaseStatus();
    
    let text = `💾 **Ma\'lumotlar Bazasi Holati**\n\n` +
        `🔗 **Ulanishlar:**\n` +
        `• Faol: ${dbStatus.connections?.active_connections || 'N/A'}\n\n` +
        `📊 **Hajmi:**\n` +
        `• ${dbStatus.dbSize?.size || 'N/A'}\n\n`;
    
    if (dbStatus.tableStats && dbStatus.tableStats.length > 0) {
        text += `📋 **Jadval statistikasi:**\n`;
        dbStatus.tableStats.slice(0, 5).forEach(table => {
            text += `• ${table.tablename}: ${table.inserts} qo\'shildi\n`;
        });
    }
    
    await ctx.editMessageText(text, {
        reply_markup: adminTechnicalKeyboard().reply_markup,
        parse_mode: 'Markdown'
    });
}

async function handleSearchType(ctx, callbackData) {
    const searchType = callbackData.replace('search_', '');
    
    switch (searchType) {
        case 'code':
            await ctx.editMessageText(
                '🔢 Kod bo\'yicha qidirish\n\nKino kodini kiriting (masalan: 123):',
                {
                    reply_markup: mainMenuKeyboard().reply_markup
                }
            );
            break;
            
        case 'name':
            await ctx.editMessageText(
                '📝 Nom bo\'yicha qidirish\n\nKino nomini kiriting:',
                {
                    reply_markup: mainMenuKeyboard().reply_markup
                }
            );
            break;
            
        case 'genre':
            await ctx.editMessageText(
                '🎭 Janr bo\'yicha qidirish\n\nJanr nomini kiriting (masalan: Aksiya, Komediya):',
                {
                    reply_markup: mainMenuKeyboard().reply_markup
                }
            );
            break;
            
        case 'year':
            await ctx.editMessageText(
                '📅 Yil bo\'yicha qidirish\n\nYilni kiriting (masalan: 2023):',
                {
                    reply_markup: mainMenuKeyboard().reply_markup
                }
            );
            break;
            
        default:
            await ctx.editMessageText(
                '🔍 **Qidirish turini tanlang:**\n\nQanday usul bilan kino qidirishni xohlaysiz?',
                {
                    reply_markup: searchTypeKeyboard().reply_markup,
                    parse_mode: 'Markdown'
                }
            );
    }
}

async function handlePagination(ctx, callbackData) {
    // Handle pagination for movie lists
    const [, page] = callbackData.split('_');
    await ctx.answerCbQuery(`Sahifa ${page}`);
}

function formatMovieCaption(movie = {}, avgRating = 0) {
    try {
        const avg = Number.isFinite(Number(avgRating)) ? Number(avgRating) : 0;
        const ratingFloor = Math.floor(avg);
        const hasHalf = (avg - ratingFloor) >= 0.5;

        const stars = '⭐'.repeat(Math.max(0, ratingFloor)) + (hasHalf ? '✨' : '');
        let emptyCount = 5 - ratingFloor - (hasHalf ? 1 : 0);
        emptyCount = Math.max(0, emptyCount);
        const emptyStars = '☆'.repeat(emptyCount);

        const fileName = movie.file_name || movie.title || 'Noma\'lum kino';
        const code = movie.code ?? 'N/A';
        const views = Number.isFinite(Number(movie.views)) ? Number(movie.views) : 0;

        let createdAt = 'Noma\'lum';
        if (movie.created_at) {
            const d = new Date(movie.created_at);
            if (!isNaN(d)) createdAt = d.toLocaleDateString('uz-UZ');
        }

        const description = (movie.description || '').toString().trim() || '📝 Tavsif mavjud emas';
        const genre = (movie.genre || '').toString().trim() || 'Noma\'lum';
        const year = movie.year || 'Noma\'lum';
        const duration = movie.duration || 'Noma\'lum';

        return `🎬 ${fileName}\n\n` +
            `🔢 Kod: ${code}\n` +
            `⭐ Reyting: ${stars}${emptyStars} (${avg.toFixed(1)})\n` +
            `👁 Ko'rishlar: ${views}\n` +
            `📅 Qo'shilgan: ${createdAt}\n\n` +
            `${description}\n\n` +
            `🎭 Janr: ${genre}\n` +
            `📅 Yil: ${year}\n` +
            `⏱ Davomiyligi: ${duration}`;
    } catch (err) {
        logger.error('formatMovieCaption error:', err);
        return '❌ Ma\'lumotni ko\'rsatishda xatolik yuz berdi';
    }
}
