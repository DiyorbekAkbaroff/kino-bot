import env from "../../config/env.js";
import messages from "../../constants/messages.js";

export default async function adminOnly(ctx, next) {
  if (env.ADMIN_IDS.includes(ctx.from.id.toString())) {
    return next();
  }
  
  return ctx.reply(messages.NO_ACCESS);
}
