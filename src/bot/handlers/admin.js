import movieService from "../../services/movieService.js";
import userService from "../../services/userService.js";
import { validateMovieData, sanitizeInput } from "../../utils/validation.js";
import { adminKeyboard, confirmationKeyboard } from "../../utils/keyboards.js";
import activityLogger from "../../utils/activityLogger.js";
import logger from "../../utils/logger.js";

export default async (ctx) => {
  try {
    const text = ctx.message.text;
    const parts = text.split(" ");
    const command = parts[0];
    const userId = ctx.from.id;

    if (command === "/add") {
      if (parts.length < 4) {
        return ctx.reply("❌ **Format noto'g'ri!**\n\n📝 **Foydalanish:**\n`/add <code> <file_id> <name> [genre] [year] [duration]`\n\n**Misol:**\n`/add 123 BAADBAAFxxx Avatar 2 Action 2022 3h12m`", { parse_mode: 'Markdown' });
      }
      
      const [, code, file_id, ...otherParts] = parts;
      const movieData = parseMovieData(code, file_id, otherParts);
      
      const validation = validateMovieData(movieData);
      if (!validation.isValid) {
        return ctx.reply(`❌ **Xatoliklar:**\n\n${validation.errors.map(err => `• ${err}`).join('\n')}`, { parse_mode: 'Markdown' });
      }
      
      await movieService.addMovie(movieData);
      await activityLogger.logActivity(userId, 'admin_add_movie', code, { movie_name: movieData.file_name });
      
      return ctx.reply(`✅ **Kino muvaffaqiyatli qo'shildi!**\n\n📌 **Kod:** ${code}\n🎬 **Nomi:** ${movieData.file_name}\n🎭 **Janr:** ${movieData.genre || 'Noma\'lum'}\n📅 **Yil:** ${movieData.year || 'Noma\'lum'}`, { parse_mode: 'Markdown' });
    }

    if (command === "/list") {
      const movies = await movieService.getAllMovies();
      if (movies.length === 0) return ctx.reply("❌ Bazada kino yo‘q");
      let msg = "🎬 Barcha kinolar:\n\n";
      movies.forEach(m => {
        msg += `📌 ${m.code} — ${m.file_name}\n`;
      });
      return ctx.reply(msg);
    }

    if (command === "/delete") {
      if (parts.length < 2) return ctx.reply("❌ Foydalanish: /delete <code>");
      const code = parts[1];
      const deleted = await movieService.deleteMovie(code);
      if (deleted) return ctx.reply(`🗑 Kino o‘chirildi: ${code}`);
      else return ctx.reply("❌ Bunday kodli kino topilmadi");
    }

    if (command === "/stats") {
      const users = await userService.countUsers();
      const movies = await movieService.countMovies();
      return ctx.reply(`📊 Statistika:\n👥 Foydalanuvchilar: ${users}\n🎬 Kinolar: ${movies}`);
    }

    if (command === "/broadcast") {
      const { default: broadcastHandler } = await import('./broadcastHandler.js');
      const { default: broadcastService } = await import('../../services/broadcastService.js');
      const message = parts.slice(1).join(" ");
      
      if (!message) {
        return await broadcastHandler.handleBroadcastCommand(ctx, 'all');
      }
      
      // Direct broadcast with message
      const result = await broadcastService.sendBroadcastMessage(
        ctx.telegram, 
        message, 
        ctx.from.id, 
        'all'
      );
      
      return ctx.reply(result.message, { parse_mode: 'Markdown' });
    }

    return ctx.reply("❓ **Noma'lum admin komandasi**\n\n📋 **Mavjud komandalar:**\n• `/add` - kino qo'shish\n• `/list` - kinolar ro'yxati\n• `/delete` - kino o'chirish\n• `/stats` - statistika\n• `/broadcast` - xabar yuborish", { parse_mode: 'Markdown' });
  } catch (error) {
    logger.error('Admin handler error:', error);
    await ctx.reply('❌ Xatolik yuz berdi. Qayta urinib ko\'ring.');
  }
};

function parseMovieData(code, file_id, otherParts) {
  // Extract movie name (required)
  let file_name = '';
  let genre = null;
  let year = null;
  let duration = null;
  
  // Find where additional data starts (genre, year, duration)
  let nameEndIndex = otherParts.length;
  
  // Look for year pattern (4 digits)
  for (let i = 0; i < otherParts.length; i++) {
    if (/^\d{4}$/.test(otherParts[i])) {
      year = parseInt(otherParts[i]);
      nameEndIndex = i;
      break;
    }
  }
  
  // Look for duration pattern (contains 'h' or 'm')
  for (let i = nameEndIndex; i < otherParts.length; i++) {
    if (/\d+[hm]/.test(otherParts[i])) {
      duration = otherParts[i];
      break;
    }
  }
  
  // Everything before year is movie name
  file_name = otherParts.slice(0, nameEndIndex).join(' ');
  
  // Genre is between name and year (if exists)
  if (nameEndIndex > 0 && year) {
    const potentialGenre = otherParts.slice(0, nameEndIndex).pop();
    if (potentialGenre && !file_name.includes(potentialGenre)) {
      genre = potentialGenre;
      file_name = otherParts.slice(0, nameEndIndex - 1).join(' ');
    }
  }
  
  return {
    code: sanitizeInput(code),
    file_id: sanitizeInput(file_id),
    file_name: sanitizeInput(file_name),
    genre: genre ? sanitizeInput(genre) : null,
    year,
    duration: duration ? sanitizeInput(duration) : null
  };
}
