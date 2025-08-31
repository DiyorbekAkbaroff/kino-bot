import admin from "../bot/handlers/admin.js";
import env from "../config/env.js";

export default {
    START: `🎬 Kino Botga xush kelibsiz!\n\n🔍 Qidirish usullari:\n• Kino kodini yuboring (masalan: 123)\n• Kino nomini yozing\n• Quyidagi tugmalardan foydalaning\n\n💡 Yordam kerak bo'lsa /help buyrug'ini yuboring`,
    WELCOME: `🎬 Kino Botga xush kelibsiz!\n\n🔍 Qidirish usullari:\n• Kino kodini yuboring (masalan: 123)\n• Kino nomini yozing\n• Quyidagi tugmalardan foydalaning\n\n💡 Yordam kerak bo'lsa /help buyrug'ini yuboring`,
    
    HELP: `🆘 Yordam bo'limi\n\n📋 Mavjud buyruqlar:\n• Kino kodi - raqam yuboring\n• Kino nomi - matn yozing\n• /random - tasodifiy kino\n• /top - eng mashhur kinolar\n• /new - yangi kinolar\n\n👨‍💼 Admin buyruqlari:\n• /add - kino qo'shish\n• /delete - kino o'chirish\n• /stats - statistika\n• /broadcast - xabar yuborish\n\n admin bilan bog'lanish uchun @dior_uzb ga murojaat qiling`,
    
    INVALID_CODE: "❌ Iltimos faqat raqam yuboring yoki kino nomini yozing",
    MOVIE_NOT_FOUND: "❌ Bunday kino topilmadi\n\n💡 Boshqa nom bilan yoki kod bilan qayta urinib ko'ring",
    NO_ACCESS: "⛔ Sizda admin huquqlari yo'q!",
    
    SEARCH_RESULTS: "🔍 Qidiruv natijalari:",
    NO_RESULTS: "❌ Hech narsa topilmadi\n\n💡 Boshqa kalit so'z bilan qayta urinib ko'ring",
    
    CHANNEL_JOIN: `📢 Botdan foydalanish uchun kanalga obuna bo'ling!\n\n👇 Quyidagi tugmani bosing va kanalga obuna bo'ling`,
    CHANNEL_JOINED: "✅ Tabriklaymiz! Endi botdan foydalanishingiz mumkin",
    
    RATING_THANKS: "⭐ Bahoyingiz uchun rahmat!",
    FAVORITE_ADDED: "❤️ Sevimlilar ro'yxatiga qo'shildi",
    FAVORITE_REMOVED: "💔 Sevimlilardan o'chirildi"
};