import env from '../../config/env.js';
import logger from '../../utils/logger.js';
import channelService from '../../services/channelService.js';
import { Markup } from 'telegraf';

// Kanal qo'shish
export const addChannelHandler = async (ctx) => {
    try {
        const userId = ctx.from.id;
        
        // Admin tekshiruvi
        if (!env.ADMIN_IDS.includes(userId.toString())) {
            return ctx.reply('❌ Bu buyruq faqat adminlar uchun!');
        }

        const args = ctx.message.text.split(' ').slice(1);
        
        if (args.length < 3) {
            return ctx.reply(
                '📝 **Kanal qo\'shish formati:**\n\n' +
                '`/addchannel @kanal_id https://t.me/kanal Kanal_nomi`\n\n' +
                '**Misol:**\n' +
                '`/addchannel @kino_kanal https://t.me/kino_kanal Kino Kanali`',
                { parse_mode: 'Markdown' }
            );
        }

        const [channelId, channelLink, ...nameParts] = args;
        const channelName = nameParts.join(' ');

        // Maksimal 5 ta kanal tekshiruvi
        const activeChannels = channelService.getActiveChannels();
        if (activeChannels.length >= 5) {
            return ctx.reply('❌ Maksimal 5 ta kanal qo\'shish mumkin!');
        }

        const result = await channelService.addChannel(
            channelId,
            channelLink,
            channelName,
            activeChannels.length + 1
        );

        if (result.success) {
            await ctx.reply(
                `✅ **Kanal muvaffaqiyatli qo'shildi!**\n\n` +
                `📺 **Nomi:** ${channelName}\n` +
                `🆔 **ID:** \`${channelId}\`\n` +
                `🔗 **Link:** ${channelLink}\n` +
                `📊 **Prioritet:** ${result.channel.priority}`,
                { parse_mode: 'Markdown' }
            );
            
            logger.info(`Admin ${userId} added channel: ${channelName} (${channelId})`);
        } else {
            await ctx.reply(`❌ Kanal qo'shishda xatolik: ${result.error}`);
        }
    } catch (error) {
        logger.error('Add channel error:', error);
        await ctx.reply('❌ Xatolik yuz berdi. Qayta urinib ko\'ring.');
    }
};

// Kanal o'chirish
export const removeChannelHandler = async (ctx) => {
    try {
        const userId = ctx.from.id;
        
        // Admin tekshiruvi
        if (!env.ADMIN_IDS.includes(userId.toString())) {
            return ctx.reply('❌ Bu buyruq faqat adminlar uchun!');
        }

        const args = ctx.message.text.split(' ').slice(1);
        
        if (args.length === 0) {
            return ctx.reply(
                '📝 **Kanal o\'chirish formati:**\n\n' +
                '`/removechannel @kanal_id`\n\n' +
                '**Misol:**\n' +
                '`/removechannel @kino_kanal`',
                { parse_mode: 'Markdown' }
            );
        }

        const channelId = args[0];
        const result = await channelService.removeChannel(channelId);

        if (result.success) {
            await ctx.reply(
                `✅ **Kanal muvaffaqiyatli o'chirildi!**\n\n` +
                `🆔 **ID:** \`${channelId}\``,
                { parse_mode: 'Markdown' }
            );
            
            logger.info(`Admin ${userId} removed channel: ${channelId}`);
        } else {
            await ctx.reply(`❌ Kanal o'chirishda xatolik: ${result.error}`);
        }
    } catch (error) {
        logger.error('Remove channel error:', error);
        await ctx.reply('❌ Xatolik yuz berdi. Qayta urinib ko\'ring.');
    }
};

// Majburiy obunani yoqish/o'chirish
export const toggleSubscriptionHandler = async (ctx) => {
    try {
        const userId = ctx.from.id;
        
        // Admin tekshiruvi
        if (!env.ADMIN_IDS.includes(userId.toString())) {
            return ctx.reply('❌ Bu buyruq faqat adminlar uchun!');
        }

        const currentStatus = channelService.isMandatorySubscriptionEnabled();
        const newStatus = !currentStatus;
        
        const result = await channelService.setMandatorySubscription(newStatus);

        if (result.success) {
            await ctx.reply(
                `✅ **Majburiy obuna ${newStatus ? 'yoqildi' : 'o\'chirildi'}!**\n\n` +
                `⚙️ **Holat:** ${newStatus ? '✅ Faol' : '❌ Nofaol'}\n\n` +
                `${newStatus ? 
                    '🔒 Endi foydalanuvchilar barcha kanallarga obuna bo\'lishi shart!' : 
                    '🔓 Foydalanuvchilar kanalga obuna bo\'lmasdan ham bot ishlatishi mumkin.'
                }`,
                { parse_mode: 'Markdown' }
            );
            
            logger.info(`Admin ${userId} ${newStatus ? 'enabled' : 'disabled'} mandatory subscription`);
        } else {
            await ctx.reply(`❌ Sozlamani o'zgartirishda xatolik: ${result.error}`);
        }
    } catch (error) {
        logger.error('Toggle subscription error:', error);
        await ctx.reply('❌ Xatolik yuz berdi. Qayta urinib ko\'ring.');
    }
};

// Kanallar ro'yxati
export const listChannelsHandler = async (ctx) => {
    try {
        const userId = ctx.from.id;
        
        // Admin tekshiruvi
        if (!env.ADMIN_IDS.includes(userId.toString())) {
            return ctx.reply('❌ Bu buyruq faqat adminlar uchun!');
        }

        const channels = channelService.getActiveChannels();
        const isMandatory = channelService.isMandatorySubscriptionEnabled();

        let text = `📋 **Kanallar Ro'yxati**\n\n`;
        text += `⚙️ **Majburiy obuna:** ${isMandatory ? '✅ Yoqilgan' : '❌ O\'chirilgan'}\n\n`;

        if (channels.length > 0) {
            text += `📺 **Faol kanallar (${channels.length}/5):**\n\n`;
            
            channels.forEach((channel, index) => {
                text += `${index + 1}. **${channel.channel_name}**\n`;
                text += `   🆔 ID: \`${channel.channel_id}\`\n`;
                text += `   🔗 Link: ${channel.channel_link}\n`;
                text += `   📊 Prioritet: ${channel.priority}\n`;
                text += `   📅 Qo'shilgan: ${new Date(channel.created_at).toLocaleDateString('uz-UZ')}\n\n`;
            });
        } else {
            text += `📺 **Faol kanallar:** Hech qanday kanal qo'shilmagan\n\n`;
        }

        text += `🎛️ **Boshqaruv buyruqlari:**\n`;
        text += `• \`/addchannel\` - Kanal qo'shish\n`;
        text += `• \`/removechannel\` - Kanal o'chirish\n`;
        text += `• \`/togglesub\` - Majburiy obunani yoqish/o'chirish`;

        await ctx.reply(text, { parse_mode: 'Markdown' });
        
        logger.info(`Admin ${userId} viewed channels list`);
    } catch (error) {
        logger.error('List channels error:', error);
        await ctx.reply('❌ Xatolik yuz berdi. Qayta urinib ko\'ring.');
    }
};

// Obuna tekshiruvi va keyboard yaratish
export const createSubscriptionKeyboard = (missingChannels) => {
    const buttons = [];
    
    // Har bir kanal uchun tugma
    missingChannels.forEach(channel => {
        buttons.push([Markup.button.url(
            `📢 ${channel.channel_name}`,
            channel.channel_link
        )]);
    });
    
    // Tekshirish tugmasi
    buttons.push([Markup.button.callback('✅ Obunani tekshirish', 'check_subscription')]);
    
    return Markup.inlineKeyboard(buttons);
};

// Obuna tekshirish handler'i
export const checkSubscriptionHandler = async (ctx) => {
    try {
        const userId = ctx.from.id;
        const result = await channelService.checkUserSubscription(userId);
        
        if (result.subscribed) {
            await ctx.editMessageText(
                '✅ **Tabriklaymiz!**\n\n' +
                '🎉 Siz barcha zaruriy kanallarga obuna bo\'ldingiz!\n' +
                '🚀 Endi botdan to\'liq foydalanishingiz mumkin.',
                { parse_mode: 'Markdown' }
            );
            
            // Asosiy menyuni ko'rsatish
            setTimeout(async () => {
                const keyboards = await import('../../utils/keyboards.js');
                ctx.reply('🎬 **Asosiy menyu:**', {
                    reply_markup: keyboards.mainMenuKeyboard().reply_markup
                });
            }, 1000);
        } else {
            await ctx.editMessageText(
                '❌ **Obuna talab qilinadi!**\n\n' +
                '🔔 Quyidagi kanallarga obuna bo\'ling va qayta tekshiring:\n\n' +
                `📊 **Qolgan kanallar:** ${result.missingChannels.length} ta`,
                {
                    reply_markup: createSubscriptionKeyboard(result.missingChannels).reply_markup,
                    parse_mode: 'Markdown'
                }
            );
        }
    } catch (error) {
        logger.error('Check subscription error:', error);
        await ctx.answerCbQuery('❌ Xatolik yuz berdi');
    }
};
