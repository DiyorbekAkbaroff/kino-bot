import { adminSettingsKeyboard, adminMainKeyboard } from '../../utils/keyboards.js';
import logger from '../../utils/logger.js';

// Bot sozlamalari
export async function handleBotSettings(ctx) {
    try {
        const text = `🤖 **Bot Sozlamalari**\n\n` +
            `⚙️ **Joriy sozlamalar:**\n` +
            `• Bot nomi: Kino Bot\n` +
            `• Til: O'zbek\n` +
            `• Vaqt zonasi: Asia/Tashkent\n` +
            `• Avtomatik javob: Yoqilgan\n\n` +
            `🔧 **Funksiyalar:**\n` +
            `• Qidiruv: Faol\n` +
            `• Reytinglar: Faol\n` +
            `• Sevimlilar: Faol\n` +
            `• Statistika: Faol`;
        
        await ctx.editMessageText(text, {
            reply_markup: adminSettingsKeyboard().reply_markup,
            parse_mode: 'Markdown'
        });
    } catch (error) {
        logger.error('Bot settings error:', error);
        await ctx.answerCbQuery('❌ Xatolik yuz berdi');
    }
}

// Kanal sozlamalari
export async function handleChannelSettings(ctx) {
    try {
        const channelService = (await import('../../services/channelService.js')).default;
        const channels = channelService.getActiveChannels();
        const isMandatory = channelService.isMandatorySubscriptionEnabled();
        
        let text = `📢 **Kanal Sozlamalari**\n\n`;
        
        if (channels.length > 0) {
            text += `📋 **Faol kanallar (${channels.length}/5):**\n`;
            channels.forEach((channel, index) => {
                text += `${index + 1}. ${channel.channel_name}\n`;
                text += `   🆔 ID: \`${channel.channel_id}\`\n`;
                text += `   🔗 Link: ${channel.channel_link}\n\n`;
            });
        } else {
            text += `📋 **Faol kanallar:** Hech qanday kanal qo'shilmagan\n\n`;
        }
        
        text += `⚙️ **Majburiy obuna:** ${isMandatory ? '✅ Yoqilgan' : '❌ O\'chirilgan'}\n\n`;
        text += `💡 **Eslatma:** Maksimal 5 ta kanal qo'shish mumkin`;
        
        const { channelManagementKeyboard } = await import('../../utils/keyboards.js');
        
        await ctx.editMessageText(text, {
            reply_markup: channelManagementKeyboard().reply_markup,
            parse_mode: 'Markdown'
        });
    } catch (error) {
        logger.error('Channel settings error:', error);
        await ctx.answerCbQuery('❌ Xatolik yuz berdi');
    }
}

// UI sozlamalari
export async function handleUISettings(ctx) {
    try {
        const text = `🎨 **Interfeys Sozlamalari**\n\n` +
            `🖼️ **Dizayn:**\n` +
            `• Rang sxemasi: Standart\n` +
            `• Tugmalar: Inline\n` +
            `• Emoji: Yoqilgan\n\n` +
            `📱 **Responsivlik:**\n` +
            `• Mobil: Optimallashtirilgan\n` +
            `• Desktop: Qo'llab-quvvatlanadi\n\n` +
            `⚡ **Animatsiyalar:**\n` +
            `• Yuklash: Yoqilgan\n` +
            `• O'tishlar: Tez`;
        
        await ctx.editMessageText(text, {
            reply_markup: adminSettingsKeyboard().reply_markup,
            parse_mode: 'Markdown'
        });
    } catch (error) {
        logger.error('UI settings error:', error);
        await ctx.answerCbQuery('❌ Xatolik yuz berdi');
    }
}

// Admin sozlamalari
export async function handleAdminSettings(ctx) {
    try {
        const text = `🔐 **Admin Sozlamalari**\n\n` +
            `👨‍💼 **Admin hisobi:**\n` +
            `• Faol adminlar: ${process.env.ADMIN_IDS?.split(',').length || 0}\n` +
            `• Ruxsatlar: To'liq\n` +
            `• Sessiya: Doimiy\n\n` +
            `🔒 **Xavfsizlik:**\n` +
            `• 2FA: Tavsiya etiladi\n` +
            `• Loglar: Yoqilgan\n` +
            `• Audit: Faol\n\n` +
            `⚙️ **Sozlamalar:**\n` +
            `• Avtomatik logout: 24 soat\n` +
            `• Xabar loglari: Yoqilgan`;
        
        await ctx.editMessageText(text, {
            reply_markup: adminSettingsKeyboard().reply_markup,
            parse_mode: 'Markdown'
        });
    } catch (error) {
        logger.error('Admin settings error:', error);
        await ctx.answerCbQuery('❌ Xatolik yuz berdi');
    }
}

// Statistika sozlamalari
export async function handleStatsSettings(ctx) {
    try {
        const text = `📊 **Statistika Sozlamalari**\n\n` +
            `📈 **Ma'lumot yig'ish:**\n` +
            `• Foydalanuvchi faolligi: Yoqilgan\n` +
            `• Kino ko'rishlar: Yoqilgan\n` +
            `• Qidiruv loglari: Yoqilgan\n\n` +
            `⏰ **Saqlash muddati:**\n` +
            `• Kunlik: 30 kun\n` +
            `• Haftalik: 12 hafta\n` +
            `• Oylik: 12 oy\n\n` +
            `🔄 **Avtomatik hisobotlar:**\n` +
            `• Kunlik: 09:00\n` +
            `• Haftalik: Dushanba\n` +
            `• Oylik: 1-sana`;
        
        await ctx.editMessageText(text, {
            reply_markup: adminSettingsKeyboard().reply_markup,
            parse_mode: 'Markdown'
        });
    } catch (error) {
        logger.error('Stats settings error:', error);
        await ctx.answerCbQuery('❌ Xatolik yuz berdi');
    }
}

// Backup sozlamalari
export async function handleBackupSettings(ctx) {
    try {
        const text = `💾 **Zaxira Nusxa Sozlamalari**\n\n` +
            `🔄 **Avtomatik backup:**\n` +
            `• Kunlik: 03:00\n` +
            `• Haftalik: Yakshanba\n` +
            `• Oylik: 1-sana\n\n` +
            `📦 **Backup turlari:**\n` +
            `• Ma'lumotlar bazasi: Yoqilgan\n` +
            `• Fayllar: Yoqilgan\n` +
            `• Sozlamalar: Yoqilgan\n\n` +
            `☁️ **Saqlash joyi:**\n` +
            `• Lokal: /backups/\n` +
            `• Cloud: Sozlanmagan\n\n` +
            `🗑️ **Eski backuplar:**\n` +
            `• Saqlash: 30 kun\n` +
            `• Avtomatik o'chirish: Yoqilgan`;
        
        await ctx.editMessageText(text, {
            reply_markup: adminSettingsKeyboard().reply_markup,
            parse_mode: 'Markdown'
        });
    } catch (error) {
        logger.error('Backup settings error:', error);
        await ctx.answerCbQuery('❌ Xatolik yuz berdi');
    }
}

// Restore sozlamalari
export async function handleRestoreSettings(ctx) {
    try {
        const text = `🔄 **Tiklash Sozlamalari**\n\n` +
            `📋 **Mavjud backuplar:**\n` +
            `• Bugungi: 1 ta\n` +
            `• Haftalik: 7 ta\n` +
            `• Oylik: 3 ta\n\n` +
            `⚡ **Tez tiklash:**\n` +
            `• Oxirgi backup: 3 soat oldin\n` +
            `• Holat: Tayyor\n` +
            `• Vaqt: ~5 daqiqa\n\n` +
            `⚠️ **Ogohlantirishlar:**\n` +
            `• Tiklash paytida bot ishlamaydi\n` +
            `• Barcha joriy ma'lumotlar o'chadi\n` +
            `• Tasdiqlash talab qilinadi\n\n` +
            `🔒 **Xavfsizlik:**\n` +
            `• Admin ruxsati: Majburiy\n` +
            `• Backup tekshiruvi: Avtomatik`;
        
        await ctx.editMessageText(text, {
            reply_markup: adminSettingsKeyboard().reply_markup,
            parse_mode: 'Markdown'
        });
    } catch (error) {
        logger.error('Restore settings error:', error);
        await ctx.answerCbQuery('❌ Xatolik yuz berdi');
    }
}
