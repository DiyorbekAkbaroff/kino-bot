import { bot } from "./bot/bot.js";
import "./config/db.js";
import logger from "./utils/logger.js";

(async () => {
  try {
    logger.info("🚀 Starting bot...");
    await bot.launch();
    logger.info("✅ Bot is running!");
  } catch (err) {
    logger.error("❌ Failed to start bot", err);
  }
})();

process.once("SIGINT", () => bot.stop("SIGINT"));
process.once("SIGTERM", () => bot.stop("SIGTERM"));
