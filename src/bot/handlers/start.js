import channelService from "../../services/channelService.js";
import { mainMenuKeyboard } from "../../utils/keyboards.js";
import { createSubscriptionKeyboard } from "./channelCommands.js";
import messages from "../../constants/messages.js";
import logger from "../../utils/logger.js";

export default async function startHandler(ctx) {
  try {
    const user = ctx.from;
    const result = await channelService.checkUserSubscription(user.id);

    if (!result.subscribed && result.missingChannels.length > 0) {
      await ctx.reply(
        '🔔 Obuna talab qilinadi!\n\n' +
        '📢 Botdan foydalanish uchun quyidagi kanallarga obuna bo\'ling:\n\n' +
        `📊 Obuna bo'lish kerak: ${result.missingChannels.length} ta kanal`,
        {
          reply_markup: createSubscriptionKeyboard(result.missingChannels).reply_markup
        }
      );
      return;
    }

    // Rasm bilan start xabarini yuborish
    await ctx.replyWithPhoto(
      'https://t.me/tolov_uchun_kartalarim/6', // Cinema/Movie themed image
      {
        caption: `${messages.WELCOME}\n\nSalom, ${user.first_name}! 🎬`,
        reply_markup: mainMenuKeyboard().reply_markup
      }
    );

    logger.info(`User started bot: ${user.id} - ${user.first_name}`);
  } catch (error) {
    logger.error("Start handler error:", error);
    await ctx.reply("❌ Xatolik yuz berdi. Qayta urinib ko'ring.");
  }
};
