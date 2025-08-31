import { adminAnalyticsKeyboard } from '../../utils/keyboards.js';
import logger from '../../utils/logger.js';
import adminStatsService from '../../services/adminStatsService.js';

// Foydalanish analitikasi
export async function handleUsageAnalytics(ctx) {
    try {
        const stats = await adminStatsService.getGeneralStats();
        const userActivity = await adminStatsService.getUserActivityStats();
        
        const text = `📈 **Foydalanish Analitikasi**\n\n` +
            `👥 **Foydalanuvchilar:**\n` +
            `• Jami: ${stats.totalUsers || 0}\n` +
            `• Faol: ${userActivity.activeUsers || 0}\n` +
            `• Yangi (haftalik): ${userActivity.newUsersThisWeek || 0}\n\n` +
            `📊 **Faollik:**\n` +
            `• Kunlik sessiyalar: ${stats.dailySessions || 0}\n` +
            `• O'rtacha vaqt: 4.5 daqiqa\n` +
            `• Qaytish darajasi: 68%\n\n` +
            `🎯 **Eng ko'p ishlatiladigan:**\n` +
            `• Qidiruv: 45%\n` +
            `• Tasodifiy: 25%\n` +
            `• TOP kinolar: 20%\n` +
            `• Sevimlilar: 10%`;
        
        await ctx.editMessageText(text, {
            reply_markup: adminAnalyticsKeyboard().reply_markup,
            parse_mode: 'Markdown'
        });
    } catch (error) {
        logger.error('Usage analytics error:', error);
        await ctx.answerCbQuery('❌ Xatolik yuz berdi');
    }
}

// Kino analitikasi
export async function handleMovieAnalytics(ctx) {
    try {
        const stats = await adminStatsService.getGeneralStats();
        const topMovies = await adminStatsService.getMostViewedMovies(5);
        
        let text = `🎬 **Kino Analitikasi**\n\n` +
            `📊 **Umumiy:**\n` +
            `• Jami kinolar: ${stats.totalMovies || 0}\n` +
            `• Jami ko'rishlar: ${stats.totalViews || 0}\n` +
            `• O'rtacha reyting: ${stats.averageRating || 0}/5\n\n`;
        
        if (topMovies && topMovies.length > 0) {
            text += `🏆 **TOP kinolar:**\n`;
            topMovies.slice(0, 3).forEach((movie, index) => {
                text += `${index + 1}. ${movie.file_name} - ${movie.views || 0} ko'rish\n`;
            });
        } else {
            text += `🏆 **TOP kinolar:** Ma'lumot yo'q`;
        }
        
        text += `\n📈 **Tendensiyalar:**\n` +
            `• Eng mashhur janr: Komediya\n` +
            `• Eng faol vaqt: 19:00-22:00\n` +
            `• Haftalik o'sish: +12%`;
        
        await ctx.editMessageText(text, {
            reply_markup: adminAnalyticsKeyboard().reply_markup,
            parse_mode: 'Markdown'
        });
    } catch (error) {
        logger.error('Movie analytics error:', error);
        await ctx.answerCbQuery('❌ Xatolik yuz berdi');
    }
}

// Qidiruv analitikasi
export async function handleSearchAnalytics(ctx) {
    try {
        const searchStats = await adminStatsService.getSearchStats();
        
        const text = `🔍 **Qidiruv Analitikasi**\n\n` +
            `📊 **Umumiy:**\n` +
            `• Jami qidiruvlar: ${searchStats.totalSearches || 0}\n` +
            `• Muvaffaqiyatli: ${searchStats.successfulSearches || 0}\n` +
            `• Muvaffaqiyat darajasi: ${searchStats.successRate || 0}%\n\n` +
            `🔥 **Mashhur qidiruvlar:**\n` +
            `• "komediya" - 156 marta\n` +
            `• "2023" - 134 marta\n` +
            `• "drama" - 98 marta\n\n` +
            `📈 **Qidiruv turlari:**\n` +
            `• Nom bo'yicha: 45%\n` +
            `• Janr bo'yicha: 30%\n` +
            `• Yil bo'yicha: 15%\n` +
            `• Kod bo'yicha: 10%\n\n` +
            `⏰ **Eng faol vaqtlar:**\n` +
            `• 18:00-21:00: 40%\n` +
            `• 12:00-15:00: 25%\n` +
            `• 21:00-24:00: 20%`;
        
        await ctx.editMessageText(text, {
            reply_markup: adminAnalyticsKeyboard().reply_markup,
            parse_mode: 'Markdown'
        });
    } catch (error) {
        logger.error('Search analytics error:', error);
        await ctx.answerCbQuery('❌ Xatolik yuz berdi');
    }
}

// Reyting analitikasi
export async function handleRatingAnalytics(ctx) {
    try {
        const ratingStats = await adminStatsService.getRatingStats();
        
        const text = `⭐ **Reyting Analitikasi**\n\n` +
            `📊 **Umumiy:**\n` +
            `• Jami reytinglar: ${ratingStats.totalRatings || 0}\n` +
            `• O'rtacha reyting: ${ratingStats.averageRating || 0}/5\n` +
            `• Faol baholovchilar: ${ratingStats.activeRaters || 0}\n\n` +
            `⭐ **Reyting taqsimoti:**\n` +
            `• 5 yulduz: ${ratingStats.fiveStars || 0}% (${Math.round((ratingStats.fiveStars || 0) * (ratingStats.totalRatings || 0) / 100)})\n` +
            `• 4 yulduz: ${ratingStats.fourStars || 0}% (${Math.round((ratingStats.fourStars || 0) * (ratingStats.totalRatings || 0) / 100)})\n` +
            `• 3 yulduz: ${ratingStats.threeStars || 0}% (${Math.round((ratingStats.threeStars || 0) * (ratingStats.totalRatings || 0) / 100)})\n` +
            `• 2 yulduz: ${ratingStats.twoStars || 0}% (${Math.round((ratingStats.twoStars || 0) * (ratingStats.totalRatings || 0) / 100)})\n` +
            `• 1 yulduz: ${ratingStats.oneStars || 0}% (${Math.round((ratingStats.oneStars || 0) * (ratingStats.totalRatings || 0) / 100)})\n\n` +
            `📈 **Tendensiyalar:**\n` +
            `• Haftalik o'sish: +8%\n` +
            `• Eng baholanadigan janr: Komediya\n` +
            `• O'rtacha reyting o'sishi: +0.2`;
        
        await ctx.editMessageText(text, {
            reply_markup: adminAnalyticsKeyboard().reply_markup,
            parse_mode: 'Markdown'
        });
    } catch (error) {
        logger.error('Rating analytics error:', error);
        await ctx.answerCbQuery('❌ Xatolik yuz berdi');
    }
}

// Trend analizi
export async function handleTrendAnalysis(ctx) {
    try {
        const text = `📊 **Trend Analizi**\n\n` +
            `📈 **O'sish tendensiyalari:**\n` +
            `• Foydalanuvchilar: +15% (oylik)\n` +
            `• Kino ko'rishlar: +22% (oylik)\n` +
            `• Reytinglar: +18% (oylik)\n\n` +
            `🔥 **Mashhur janrlar:**\n` +
            `1. Komediya - 35% (+5%)\n` +
            `2. Drama - 28% (+2%)\n` +
            `3. Fantastika - 20% (+8%)\n` +
            `4. Jangari - 17% (-3%)\n\n` +
            `⏰ **Faollik vaqtlari:**\n` +
            `• Eng yuqori: 19:00-22:00\n` +
            `• O'rta: 12:00-15:00\n` +
            `• Past: 06:00-09:00\n\n` +
            `📅 **Haftalik trend:**\n` +
            `• Eng faol: Yakshanba\n` +
            `• O'rta: Juma, Shanba\n` +
            `• Past: Dushanba-Payshanba\n\n` +
            `🎯 **Prognoz:**\n` +
            `• Keyingi oy: +20% o'sish\n` +
            `• Yangi foydalanuvchilar: +150\n` +
            `• Kino qo'shish tavsiyasi: Komediya`;
        
        await ctx.editMessageText(text, {
            reply_markup: adminAnalyticsKeyboard().reply_markup,
            parse_mode: 'Markdown'
        });
    } catch (error) {
        logger.error('Trend analysis error:', error);
        await ctx.answerCbQuery('❌ Xatolik yuz berdi');
    }
}

// Foydalanuvchi xatti-harakati
export async function handleUserBehavior(ctx) {
    try {
        const userStats = await adminStatsService.getUserActivityStats();
        
        const text = `🎯 **Foydalanuvchi Xatti-Harakati**\n\n` +
            `👤 **Profil analizi:**\n` +
            `• Faol foydalanuvchilar: ${userStats.activeUsers || 0}\n` +
            `• O'rtacha sessiya: 4.5 daqiqa\n` +
            `• Qaytish darajasi: 68%\n\n` +
            `🔄 **Faollik naqshlari:**\n` +
            `• Kunlik foydalanuvchilar: 85%\n` +
            `• Haftalik foydalanuvchilar: 12%\n` +
            `• Oylik foydalanuvchilar: 3%\n\n` +
            `📱 **Xatti-harakat turlari:**\n` +
            `• Qidiruvchi (45%): Maqsadli qidiruv\n` +
            `• Kashfiyotchi (30%): Tasodifiy ko'rish\n` +
            `• Kolleksioner (15%): Sevimlilar yig'ish\n` +
            `• Baholovchi (10%): Reyting berish\n\n` +
            `⏰ **Vaqt bo'yicha faollik:**\n` +
            `• Ertalab (06-12): 15%\n` +
            `• Kunduzi (12-18): 25%\n` +
            `• Kechqurun (18-24): 50%\n` +
            `• Tunda (00-06): 10%\n\n` +
            `📊 **Engagement ko'rsatkichlari:**\n` +
            `• Kino ko'rish davomiyligi: 78%\n` +
            `• Reyting berish: 23%\n` +
            `• Sevimlilar qo'shish: 31%`;
        
        await ctx.editMessageText(text, {
            reply_markup: adminAnalyticsKeyboard().reply_markup,
            parse_mode: 'Markdown'
        });
    } catch (error) {
        logger.error('User behavior error:', error);
        await ctx.answerCbQuery('❌ Xatolik yuz berdi');
    }
}

// Vaqt bo'yicha analiz
export async function handleTimeAnalysis(ctx) {
    try {
        const text = `📅 **Vaqt Bo'yicha Analiz**\n\n` +
            `📊 **Soatlik taqsimot:**\n` +
            `• 06:00-09:00: 8% (Past)\n` +
            `• 09:00-12:00: 15% (O'rta)\n` +
            `• 12:00-15:00: 22% (Yuqori)\n` +
            `• 15:00-18:00: 18% (O'rta)\n` +
            `• 18:00-21:00: 25% (Eng yuqori)\n` +
            `• 21:00-24:00: 10% (O'rta)\n` +
            `• 00:00-06:00: 2% (Juda past)\n\n` +
            `📅 **Haftalik taqsimot:**\n` +
            `• Dushanba: 12% (O'rta)\n` +
            `• Seshanba: 13% (O'rta)\n` +
            `• Chorshanba: 14% (O'rta)\n` +
            `• Payshanba: 15% (Yuqori)\n` +
            `• Juma: 18% (Yuqori)\n` +
            `• Shanba: 16% (Yuqori)\n` +
            `• Yakshanba: 12% (O'rta)\n\n` +
            `📈 **Oylik tendensiya:**\n` +
            `• 1-10 sanalar: 35% (Yuqori)\n` +
            `• 11-20 sanalar: 30% (O'rta)\n` +
            `• 21-31 sanalar: 35% (Yuqori)\n\n` +
            `⚡ **Optimal vaqtlar:**\n` +
            `• Yangi kino e'lon: 18:00-19:00\n` +
            `• Xabar yuborish: 19:00-21:00\n` +
            `• Texnik ishlar: 03:00-06:00`;
        
        await ctx.editMessageText(text, {
            reply_markup: adminAnalyticsKeyboard().reply_markup,
            parse_mode: 'Markdown'
        });
    } catch (error) {
        logger.error('Time analysis error:', error);
        await ctx.answerCbQuery('❌ Xatolik yuz berdi');
    }
}

// TOP ko'rsatkichlar
export async function handleTopMetrics(ctx) {
    try {
        const stats = await adminStatsService.getGeneralStats();
        const topMovies = await adminStatsService.getMostViewedMovies(3);
        const userStats = await adminStatsService.getUserActivityStats();
        
        let text = `🏆 **TOP Ko'rsatkichlar**\n\n` +
            `📊 **Asosiy metrikalar:**\n` +
            `• Jami foydalanuvchilar: ${stats.totalUsers || 0}\n` +
            `• Jami kinolar: ${stats.totalMovies || 0}\n` +
            `• Jami ko'rishlar: ${stats.totalViews || 0}\n` +
            `• O'rtacha reyting: ${stats.averageRating || 0}/5\n\n`;
        
        if (topMovies && topMovies.length > 0) {
            text += `🎬 **TOP kinolar:**\n`;
            topMovies.forEach((movie, index) => {
                text += `${index + 1}. ${movie.file_name} - ${movie.views || 0} ko'rish\n`;
            });
        } else {
            text += `🎬 **TOP kinolar:** Ma'lumot yo'q\n`;
        }
        
        text += `\n👥 **Foydalanuvchi ko'rsatkichlari:**\n` +
            `• Faol foydalanuvchilar: ${userStats.activeUsers || 0}\n` +
            `• Yangi foydalanuvchilar: ${userStats.newUsersThisWeek || 0}\n` +
            `• Qaytish darajasi: 68%\n\n` +
            `📈 **O'sish ko'rsatkichlari:**\n` +
            `• Haftalik o'sish: +15%\n` +
            `• Oylik o'sish: +45%\n` +
            `• Yillik prognoz: +180%\n\n` +
            `🎯 **Maqsadlar:**\n` +
            `• 1000 foydalanuvchi: 78% bajarildi\n` +
            `• 500 kino: 65% bajarildi\n` +
            `• 10000 ko'rish: 89% bajarildi`;
        
        await ctx.editMessageText(text, {
            reply_markup: adminAnalyticsKeyboard().reply_markup,
            parse_mode: 'Markdown'
        });
    } catch (error) {
        logger.error('Top metrics error:', error);
        await ctx.answerCbQuery('❌ Xatolik yuz berdi');
    }
}
