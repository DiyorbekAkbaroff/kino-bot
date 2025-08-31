import channelService from "../../services/channelService.js";
import { channelKeyboard } from "../../utils/keyboards.js";
import messages from "../../constants/messages.js";
import env from "../../config/env.js";

export default async (ctx, next) => {
  const userId = ctx.from.id;
  
  // Skip channel check for admins
  if (env.ADMIN_IDS && env.ADMIN_IDS.includes(userId.toString())) {
    return next();
  }
  
  const isMember = await channelService.checkUser(userId);

  if (!isMember) {
    const channelLink = env.CHANNEL_LINK || `https://t.me/${env.CHANNEL_ID.replace('@', '')}`;
    
    return ctx.reply(messages.CHANNEL_JOIN, {
      reply_markup: channelKeyboard(channelLink).reply_markup,
      parse_mode: 'Markdown'
    });
  }

  return next();
};
