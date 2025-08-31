import logger from "../../utils/logger.js";
import movieService from "../../services/movieService.js";
import userManagementService from "../../services/userManagementService.js";
import adminStatsService from "../../services/adminStatsService.js";
import { startChannelUpload } from "./channelUpload.js";
import { 
    adminMoviesKeyboard, 
    adminUsersKeyboard, 
    adminMessagesKeyboard, 
    adminSettingsKeyboard,
    adminTechnicalKeyboard,
    adminAnalyticsKeyboard,
    adminSecurityKeyboard,
    adminStatsKeyboard
} from "../../utils/keyboards.js";

// MOVIE MANAGEMENT
export async function handleListMovies(ctx) {
    try {
        const movies = await movieService.getAllMovies(20);
        let text = `📋 **Kinolar Ro'yxati**\n\n`;
        
        if (movies.length > 0) {
            text += `📊 **Jami kinolar:** ${movies.length}\n\n`;
            movies.slice(0, 15).forEach((movie, index) => {
                text += `${index + 1}. **${movie.file_name}**\n`;
                text += `   🔢 Kod: \`${movie.code}\`\n`;
                text += `   👁 Ko'rishlar: ${movie.views || 0}\n\n`;
            });
        } else {
            text += `❌ Hozircha kinolar mavjud emas.`;
        }
        
        await ctx.editMessageText(text, {
            reply_markup: adminMoviesKeyboard().reply_markup,
            parse_mode: 'Markdown'
        });
    } catch (error) {
        logger.error('List movies error:', error);
        await ctx.answerCbQuery('❌ Xatolik yuz berdi');
    }
}

export async function handleChannelUpload(ctx) {
    try {
        await startChannelUpload(ctx);
        await ctx.answerCbQuery('✅ Kino yuklash rejimi boshlandi');
    } catch (error) {
        logger.error('Channel upload error:', error);
        await ctx.answerCbQuery('❌ Xatolik yuz berdi');
    }
}

export async function handleGenreManagement(ctx) {
    try {
        const genreStats = await adminStatsService.getGenreStats();
        let text = `🏷️ **Janr Boshqaruvi**\n\n`;
        
        if (genreStats.length > 0) {
            text += `📊 **Mavjud janrlar:**\n\n`;
            genreStats.forEach((genre, index) => {
                text += `${index + 1}. **${genre.genre}** - ${genre.movie_count} kino\n`;
            });
        } else {
            text += `❌ Hozircha janrlar mavjud emas.`;
        }
        
        await ctx.editMessageText(text, {
            reply_markup: adminMoviesKeyboard().reply_markup,
            parse_mode: 'Markdown'
        });
    } catch (error) {
        logger.error('Genre management error:', error);
        await ctx.answerCbQuery('❌ Xatolik yuz berdi');
    }
}

export async function handleMoviesByYear(ctx) {
    try {
        const yearStats = await movieService.getMoviesByYear();
        let text = `📅 **Yil Bo'yicha Kinolar**\n\n`;
        
        if (yearStats.length > 0) {
            text += `📊 **Yillar bo'yicha taqsimot:**\n\n`;
            yearStats.slice(0, 10).forEach((year, index) => {
                text += `${index + 1}. **${year.year || 'Noma\'lum'}** - ${year.count} kino\n`;
            });
        } else {
            text += `❌ Yil ma'lumotlari mavjud emas.`;
        }
        
        await ctx.editMessageText(text, {
            reply_markup: adminMoviesKeyboard().reply_markup,
            parse_mode: 'Markdown'
        });
    } catch (error) {
        logger.error('Movies by year error:', error);
        await ctx.answerCbQuery('❌ Xatolik yuz berdi');
    }
}

// USER MANAGEMENT
export async function handleAllUsers(ctx) {
    try {
        const userStats = await userManagementService.getUserStatsSummary();
        const topUsers = await userManagementService.getTopUsers(10);
        
        let text = `👥 **Barcha Foydalanuvchilar**\n\n`;
        text += `📊 **Umumiy ma'lumotlar:**\n`;
        text += `• Jami: ${userStats.total_users || 0}\n`;
        text += `• Bugun aktiv: ${userStats.active_today || 0}\n`;
        text += `• Bloklangan: ${userStats.blocked_users || 0}\n`;
        text += `• VIP: ${userStats.vip_users || 0}\n\n`;
        
        if (topUsers.length > 0) {
            text += `🔥 **Eng faol foydalanuvchilar:**\n`;
            topUsers.slice(0, 5).forEach((user, index) => {
                text += `${index + 1}. ${user.first_name || 'Noma\'lum'} - ${user.total_activity} faollik\n`;
            });
        }
        
        await ctx.editMessageText(text, {
            reply_markup: adminUsersKeyboard().reply_markup,
            parse_mode: 'Markdown'
        });
    } catch (error) {
        logger.error('All users error:', error);
        await ctx.answerCbQuery('❌ Xatolik yuz berdi');
    }
}

export async function handleUserStatsDetailed(ctx) {
    try {
        const userStats = await userManagementService.getUserStatsSummary();
        
        let text = `📊 **Batafsil Foydalanuvchi Statistikasi**\n\n`;
        text += `👥 **Umumiy ko'rsatkichlar:**\n`;
        text += `• Jami foydalanuvchilar: ${userStats.total_users || 0}\n`;
        text += `• Bugun yangi: ${userStats.new_today || 0}\n`;
        text += `• Bu hafta yangi: ${userStats.new_this_week || 0}\n`;
        text += `• Bu oy yangi: ${userStats.new_this_month || 0}\n\n`;
        
        text += `🟢 **Faollik:**\n`;
        text += `• Bugun aktiv: ${userStats.active_today || 0}\n`;
        text += `• Bu hafta aktiv: ${userStats.active_this_week || 0}\n`;
        text += `• Bu oy aktiv: ${userStats.active_this_month || 0}`;
        
        await ctx.editMessageText(text, {
            reply_markup: adminUsersKeyboard().reply_markup,
            parse_mode: 'Markdown'
        });
    } catch (error) {
        logger.error('User stats detailed error:', error);
        await ctx.answerCbQuery('❌ Xatolik yuz berdi');
    }
}

// MESSAGE MANAGEMENT
export async function handleMessageTemplates(ctx) {
    const templates = [
        "🎉 Yangi kinolar qo'shildi!",
        "📢 Botimizda yangi funksiyalar!",
        "🔥 TOP kinolarni ko'ring!",
        "👑 VIP imkoniyatlar!",
        "📊 Statistikangizni tekshiring!"
    ];
    
    let text = `📋 **Xabar Shablonlari**\n\n`;
    templates.forEach((template, index) => {
        text += `${index + 1}. ${template}\n\n`;
    });
    
    await ctx.editMessageText(text, {
        reply_markup: adminMessagesKeyboard().reply_markup,
        parse_mode: 'Markdown'
    });
}

export async function handleScheduledMessage(ctx) {
    await ctx.editMessageText(
        `⏰ **Rejalashtirilgan Xabar**\n\n` +
        `📅 **Joriy rejalar:**\n` +
        `• Haftalik yangiliklar - Har dushanba 09:00\n` +
        `• Oy yakunlari - Har oyning oxiri\n\n` +
        `⚙️ **Sozlamalar:**\n` +
        `• Avtomatik yuborish: Yoqilgan\n` +
        `• Vaqt zonasi: Asia/Tashkent`,
        {
            reply_markup: adminMessagesKeyboard().reply_markup,
            parse_mode: 'Markdown'
        }
    );
}

export async function handleMessageStats(ctx) {
    try {
        const adminActions = await userManagementService.getAdminActions(50);
        const messageActions = adminActions.filter(action => 
            action.action_type.includes('message') || action.action_type.includes('broadcast')
        );
        
        let text = `📊 **Xabar Statistikasi**\n\n`;
        text += `📈 **Umumiy ko'rsatkichlar:**\n`;
        text += `• Jami yuborilgan: ${messageActions.length}\n`;
        text += `• Bu hafta: ${messageActions.filter(a => 
            new Date(a.created_at) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
        ).length}\n\n`;
        
        await ctx.editMessageText(text, {
            reply_markup: adminMessagesKeyboard().reply_markup,
            parse_mode: 'Markdown'
        });
    } catch (error) {
        logger.error('Message stats error:', error);
        await ctx.answerCbQuery('❌ Xatolik yuz berdi');
    }
}

export async function handleMessageHistory(ctx) {
    try {
        const adminActions = await userManagementService.getAdminActions(30);
        const messageActions = adminActions.filter(action => 
            action.action_type.includes('message') || action.action_type.includes('broadcast')
        );
        
        let text = `📝 **Xabar Tarixi**\n\n`;
        
        if (messageActions.length > 0) {
            messageActions.slice(0, 10).forEach((action, index) => {
                const date = new Date(action.created_at).toLocaleDateString('uz-UZ');
                text += `${index + 1}. ${action.action_type} - ${date}\n`;
            });
        } else {
            text += `❌ Xabar tarixi mavjud emas.`;
        }
        
        await ctx.editMessageText(text, {
            reply_markup: adminMessagesKeyboard().reply_markup,
            parse_mode: 'Markdown'
        });
    } catch (error) {
        logger.error('Message history error:', error);
        await ctx.answerCbQuery('❌ Xatolik yuz berdi');
    }
}

// Note: Additional handlers are exported from adminExtended.js
