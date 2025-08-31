import logger from "../../utils/logger.js";
import movieService from "../../services/movieService.js";
import adminStatsService from "../../services/adminStatsService.js";
import { adminMoviesKeyboard } from "../../utils/keyboards.js";

// Complete implementation for missing callback handlers
export async function handleMovieStats(ctx) {
    try {
        const movieStats = await movieService.getMovieStats();
        const latestMovies = await movieService.getLatestMovies(5);
        
        let text = `🎬 **Kino Statistikasi**\n\n` +
            `📊 **Umumiy ma'lumotlar:**\n` +
            `• Jami kinolar: ${movieStats.totalMovies || 0}\n` +
            `• Jami ko'rishlar: ${movieStats.totalViews || 0}\n` +
            `• O'rtacha reyting: ${movieStats.avgRating || 0}\n` +
            `• Jami reytinglar: ${movieStats.totalRatings || 0}\n\n`;
        
        if (latestMovies.length > 0) {
            text += `🆕 **So'nggi qo'shilgan kinolar:**\n`;
            latestMovies.forEach((movie, index) => {
                const addedDate = new Date(movie.created_at).toLocaleDateString('uz-UZ');
                text += `${index + 1}. ${movie.file_name} - ${addedDate}\n`;
            });
        }
        
        await ctx.editMessageText(text, {
            reply_markup: adminMoviesKeyboard().reply_markup,
            parse_mode: 'Markdown'
        });
    } catch (error) {
        logger.error('Movie stats error:', error);
        await ctx.answerCbQuery('❌ Xatolik yuz berdi');
    }
}

export async function handleMostViewedMovies(ctx) {
    try {
        const mostViewed = await movieService.getMostViewedMovies(10);
        
        let text = `🔥 **Eng Ko'p Ko'rilgan Kinolar**\n\n`;
        
        if (mostViewed.length > 0) {
            text += `📊 **Top ${mostViewed.length} kinolar:**\n\n`;
            mostViewed.forEach((movie, index) => {
                text += `${index + 1}. **${movie.file_name}**\n`;
                text += `   👁 Ko'rishlar: ${movie.views || 0}\n`;
                text += `   🔢 Kod: \`${movie.code}\`\n\n`;
            });
        } else {
            text += `❌ Hozircha ko'rilgan kinolar yo'q.`;
        }
        
        await ctx.editMessageText(text, {
            reply_markup: adminMoviesKeyboard().reply_markup,
            parse_mode: 'Markdown'
        });
    } catch (error) {
        logger.error('Most viewed movies error:', error);
        await ctx.answerCbQuery('❌ Xatolik yuz berdi');
    }
}
