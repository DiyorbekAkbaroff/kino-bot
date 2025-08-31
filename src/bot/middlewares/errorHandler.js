import logger from "../../utils/logger.js";

export default async (ctx, next) => {
    try {
        await next();
    } catch (error) {
        logger.error('Middleware error:', {
            error: error.message,
            stack: error.stack,
            userId: ctx.from?.id,
            username: ctx.from?.username,
            messageText: ctx.message?.text,
            callbackData: ctx.callbackQuery?.data
        });

        // Send user-friendly error message
        const errorMessage = getErrorMessage(error);
        
        try {
            if (ctx.callbackQuery) {
                await ctx.answerCbQuery('❌ Xatolik yuz berdi');
                await ctx.reply(errorMessage);
            } else {
                await ctx.reply(errorMessage);
            }
        } catch (replyError) {
            logger.error('Failed to send error message:', replyError);
        }
    }
};

function getErrorMessage(error) {
    // Database connection errors
    if (error.message.includes('connection') || error.message.includes('ECONNREFUSED')) {
        return '🔧 Ma\'lumotlar bazasi bilan bog\'lanishda xatolik. Iltimos, keyinroq qayta urinib ko\'ring.';
    }
    
    // Network errors
    if (error.message.includes('network') || error.message.includes('timeout')) {
        return '🌐 Tarmoq xatoligi. Internet aloqangizni tekshiring va qayta urinib ko\'ring.';
    }
    
    // File not found errors
    if (error.message.includes('file_id') || error.message.includes('Bad Request: wrong file identifier')) {
        return '📁 Fayl topilmadi yoki buzilgan. Admin bilan bog\'laning.';
    }
    
    // Permission errors
    if (error.message.includes('Forbidden') || error.message.includes('not enough rights')) {
        return '🚫 Ruxsat yo\'q. Botga kerakli huquqlar berilganligini tekshiring.';
    }
    
    // Rate limit errors
    if (error.message.includes('Too Many Requests') || error.message.includes('retry_after')) {
        return '⏳ Juda ko\'p so\'rov yuborildi. Biroz kutib, qayta urinib ko\'ring.';
    }
    
    // Default error message
    return '❌ Kutilmagan xatolik yuz berdi. Qayta urinib ko\'ring yoki admin bilan bog\'laning.';
}
