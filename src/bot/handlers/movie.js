import movieService from "../../services/movieService.js";
import favoriteService from "../../services/favoriteService.js";
import ratingService from "../../services/ratingService.js";
import messages from "../../constants/messages.js";
import { movieActionsKeyboard, movieListKeyboard } from "../../utils/keyboards.js";
import logger from "../../utils/logger.js";

export default async (ctx) => {
  try {
    const text = ctx.message.text.trim();
    const userId = ctx.from.id;

    // Check if it's a movie code (numbers only)
    if (/^\d+$/.test(text)) {
      await handleMovieByCode(ctx, parseInt(text), userId);
    } else {
      // Search by movie name
      await handleMovieSearch(ctx, text, userId);
    }
  } catch (error) {
    logger.error('Movie handler error:', error);
    await ctx.reply('❌ Xatolik yuz berdi. Qayta urinib ko\'ring.');
  }
};

async function handleMovieByCode(ctx, code, userId) {
  const movie = await movieService.getMovieByCode(code);

  if (!movie) {
    return ctx.reply(messages.MOVIE_NOT_FOUND);
  }

  // Increment view count
  await movieService.incrementViews(code);
  
  // Get additional data
  const isFavorite = await favoriteService.isFavorite(userId, code);
  const avgRating = await ratingService.getAverageRating(code);
  
  const caption = formatMovieCaption(movie, avgRating);

  await ctx.replyWithVideo(movie.file_id, {
    caption,
    reply_markup: movieActionsKeyboard(code, isFavorite).reply_markup,
    parse_mode: 'Markdown'
  });
}

async function handleMovieSearch(ctx, searchText, userId) {
  const movies = await movieService.searchMovies(searchText);

  if (movies.length === 0) {
    return ctx.reply(messages.NO_RESULTS);
  }

  if (movies.length === 1) {
    // If only one result, show it directly
    const movie = movies[0];
    await movieService.incrementViews(movie.code);
    
    const isFavorite = await favoriteService.isFavorite(userId, movie.code);
    const avgRating = await ratingService.getAverageRating(movie.code);
    
    const caption = formatMovieCaption(movie, avgRating);

    await ctx.replyWithVideo(movie.file_id, {
      caption,
      reply_markup: movieActionsKeyboard(movie.code, isFavorite).reply_markup,
      parse_mode: 'Markdown'
    });
  } else {
    // Show search results
    await ctx.reply(`${messages.SEARCH_RESULTS}\n\n📝 "${searchText}" uchun ${movies.length} ta natija topildi:`, {
      reply_markup: movieListKeyboard(movies).reply_markup,
      parse_mode: 'Markdown'
    });
  }
}

function formatMovieCaption(movie, avgRating = 0) {
  const stars = '⭐'.repeat(Math.floor(avgRating)) + (avgRating % 1 >= 0.5 ? '✨' : '');
  const emptyStars = '☆'.repeat(5 - Math.floor(avgRating) - (avgRating % 1 >= 0.5 ? 1 : 0));
  
  return `🎬 ${movie.file_name}\n\n` +
    `🔢 Kod: ${movie.code}\n` +
    `⭐ Reyting: ${stars}${emptyStars} (${avgRating.toFixed(1)})\n` +
    `👁 Ko'rishlar: ${movie.views || 0}\n` +
    `📅 Qo'shilgan: ${new Date(movie.created_at).toLocaleDateString('uz-UZ')}\n\n` +
    `${movie.description || '📝 Tavsif mavjud emas'}\n\n` +
    `🎭 Janr: ${movie.genre || 'Noma\'lum'}\n` +
    `📅 Yil: ${movie.year || 'Noma\'lum'}\n` +
    `⏱ Davomiyligi: ${movie.duration || 'Noma\'lum'}\n` +
    `${movie.trailer ? `\n🎥 Trailer: ${movie.trailer}` : ''}`;
}
