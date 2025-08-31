import { Telegraf } from "telegraf";
import dotenv from "dotenv";
import startHandler from "./handlers/start.js";
import callbackHandler from "./handlers/callback.js";
import adminHandler from "./handlers/admin.js";
import { adminPanelHandler, quickStatsHandler, systemStatusHandler } from './handlers/adminCommands.js';
import broadcastHandler from './handlers/broadcastHandler.js';
import { 
    addChannelHandler, 
    removeChannelHandler, 
    toggleSubscriptionHandler, 
    listChannelsHandler,
    checkSubscriptionHandler 
} from './handlers/channelCommands.js';
import channelCheck from "./handlers/channel.js";
import adminOnly from "./middlewares/auth.js";
import errorHandler from "./middlewares/errorHandler.js";
import logger from "../utils/logger.js";
import messages from "../constants/messages.js";
import movieService from "../services/movieService.js";
import favoriteService from "../services/favoriteService.js";
import ratingService from "../services/ratingService.js";
import { movieActionsKeyboard } from "../utils/keyboards.js";
import { handleChannelMessage, cancelUpload } from "./handlers/channelUpload.js";

dotenv.config();

export const bot = new Telegraf(process.env.BOT_TOKEN);

// Global error handling
bot.use(errorHandler);

// Channel check middleware
bot.use(channelCheck);

// Commands
bot.start(startHandler);
bot.help((ctx) => ctx.reply(messages.HELP, { parse_mode: 'Markdown' }));
bot.command("random", async (ctx) => {
  const movie = await movieService.getRandomMovie();
  if (movie) {
    await movieService.incrementViews(movie.code);
    const isFavorite = await favoriteService.isFavorite(ctx.from.id, movie.code);
    const avgRating = await ratingService.getAverageRating(movie.code);
    
    const stars = '⭐'.repeat(Math.floor(avgRating)) + (avgRating % 1 >= 0.5 ? '✨' : '');
    const emptyStars = '☆'.repeat(5 - Math.floor(avgRating) - (avgRating % 1 >= 0.5 ? 1 : 0));
    
    const caption = `🎬 **${movie.file_name}**\n\n` +
      `🔢 Kod: \`${movie.code}\`\n` +
      `⭐ Reyting: ${stars}${emptyStars} (${avgRating.toFixed(1)})\n` +
      `👁 Ko'rishlar: ${movie.views || 0}\n` +
      `📅 Qo'shilgan: ${new Date(movie.created_at).toLocaleDateString('uz-UZ')}\n\n` +
      `${movie.description || '📝 Tavsif mavjud emas'}\n\n` +
      `🎭 Janr: ${movie.genre || 'Noma\'lum'}\n` +
      `📅 Yil: ${movie.year || 'Noma\'lum'}\n` +
      `⏱ Davomiyligi: ${movie.duration || 'Noma\'lum'}\n` +
      `${movie.trailer ? `\n🎥 Trailer: ${movie.trailer}` : ''}`;
    
    await ctx.replyWithVideo(movie.file_id, {
      caption,
      reply_markup: movieActionsKeyboard(movie.code, isFavorite).reply_markup,
      parse_mode: 'Markdown'
    });
  } else {
    await ctx.reply('❌ Hozircha kinolar mavjud emas');
  }
});

// Admin commands
bot.command('admin', adminPanelHandler);
bot.command('stats', quickStatsHandler);
bot.command('status', systemStatusHandler);

// Channel management commands (deprecated - now using inline buttons)
// bot.command('addchannel', addChannelHandler);
// bot.command('removechannel', removeChannelHandler);
// bot.command('togglesub', toggleSubscriptionHandler);
// bot.command('listchannels', listChannelsHandler);

// Broadcast commands
bot.command('confirm', broadcastHandler.handleConfirmCommand.bind(broadcastHandler));
bot.command('cancel', broadcastHandler.handleCancelCommand.bind(broadcastHandler));

// Upload session commands
bot.command('cancel_upload', (ctx) => cancelUpload(ctx));
bot.command('skip', async (ctx) => {
    const uploadHandled = await handleChannelMessage(ctx);
    if (!uploadHandled) {
        await ctx.reply('❌ Hozir yuklash sessiyasi mavjud emas.');
    }
});

// Text message handler for broadcast sessions and channel management
bot.on('text', async (ctx) => {
    // Check for channel upload sessions first
    const uploadHandled = await handleChannelMessage(ctx);
    if (uploadHandled) return;
    
    // Check for channel management sessions
    const { handleChannelSessionMessage } = await import('./handlers/channelInlineHandlers.js');
    const channelHandled = await handleChannelSessionMessage(ctx);
    if (channelHandled) return;
    
    // Check for broadcast sessions
    const broadcastHandled = await broadcastHandler.handleIncomingMessage(ctx);
    if (broadcastHandled) return;
    
    // Regular text handling
    const movieHandler = (await import('./handlers/movie.js')).default;
    await movieHandler(ctx);
});

// Legacy admin commands
bot.command("add", adminOnly, adminHandler);
bot.command("delete", adminOnly, adminHandler);
bot.command("list", adminOnly, adminHandler);
bot.command("stats", adminOnly, adminHandler);
bot.command("broadcast", adminOnly, adminHandler);

// Callback query handlers
bot.on("callback_query", async (ctx) => {
    if (ctx.callbackQuery.data === 'check_subscription') {
        await checkSubscriptionHandler(ctx);
    } else {
        await callbackHandler(ctx);
    }
});

// Video message handler for channel uploads
bot.on('video', async (ctx) => {
    // Check for channel upload sessions first
    const uploadHandled = await handleChannelMessage(ctx);
    if (uploadHandled) return;
    
    // Regular video handling if needed
});

// Error handling
bot.catch((err, ctx) => {
  logger.error('Bot error:', err);
  ctx.reply('❌ Xatolik yuz berdi. Qayta urinib ko\'ring.');
});
