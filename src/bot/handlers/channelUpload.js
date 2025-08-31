import movieService from "../../services/movieService.js";
import logger from "../../utils/logger.js";

// Store upload sessions
const uploadSessions = new Map();

export async function startChannelUpload(ctx) {
    const userId = ctx.from.id;
    
    uploadSessions.set(userId, {
        step: 'waiting_video',
        startTime: Date.now()
    });
    
    await ctx.reply(`🎬 **Kino yuklash rejimi**

📋 Quyidagi tartibda amal qiling:

1️⃣ Kinoni kanalga yuklang
2️⃣ Kanaldan kinoni botga forward qiling
3️⃣ Kino nomi va ma'lumotlarini kiriting

🎯 Endi kanaldan videoni forward qiling...`, {
        parse_mode: 'Markdown'
    });
}

export async function handleChannelMessage(ctx) {
    const userId = ctx.from.id;
    const session = uploadSessions.get(userId);
    
    if (!session) return false;
    
    try {
        if (session.step === 'waiting_video' && ctx.message.video) {
            // Get file_id from forwarded video
            const fileId = ctx.message.video.file_id;
            const fileName = ctx.message.caption || 'Nomsiz kino';
            
            // Get next movie number
            const nextNumber = await getNextMovieNumber();
            
            session.fileId = fileId;
            session.fileName = fileName;
            session.movieNumber = nextNumber;
            session.step = 'waiting_details';
            
            await ctx.reply(`✅ Video qabul qilindi!

🔢 **Kino raqami:** ${nextNumber}
📁 **File ID:** \`${fileId}\`
🎬 **Fayl nomi:** ${fileName}

📝 Endi qo'shimcha ma'lumotlarni kiriting (yoki /skip yozing):

**Format:**
Janr: Aksiya
Yil: 2023
Davomiyligi: 120 daqiqa
Tavsif: Kino haqida qisqacha ma'lumot
Trailer: https://youtube.com/...`, {
                parse_mode: 'Markdown'
            });
            
            return true;
        }
        
        if (session.step === 'waiting_details') {
            let movieData = {
                code: session.movieNumber,
                file_id: session.fileId,
                file_name: session.fileName
            };
            
            if (ctx.message.text === '/skip') {
                // Save with minimal data
                await movieService.addMovie(movieData);
            } else {
                // Parse additional details
                const details = parseMovieDetails(ctx.message.text);
                movieData = { ...movieData, ...details };
                await movieService.addMovie(movieData);
            }
            
            uploadSessions.delete(userId);
            
            await ctx.reply(`🎉 **Kino muvaffaqiyatli qo'shildi!**

🔢 **Raqam:** ${session.movieNumber}
🎬 **Nom:** ${movieData.file_name}
${movieData.genre ? `🎭 **Janr:** ${movieData.genre}\n` : ''}${movieData.year ? `📅 **Yil:** ${movieData.year}\n` : ''}${movieData.duration ? `⏱ **Davomiyligi:** ${movieData.duration}\n` : ''}
✅ Foydalanuvchilar endi \`${session.movieNumber}\` raqamini yozib kinoni ko'rishlari mumkin!`, {
                parse_mode: 'Markdown'
            });
            
            return true;
        }
        
    } catch (error) {
        logger.error('Channel upload error:', error);
        uploadSessions.delete(userId);
        await ctx.reply('❌ Xatolik yuz berdi. Qayta urinib ko\'ring.');
        return true;
    }
    
    return false;
}

export function cancelUpload(ctx) {
    const userId = ctx.from.id;
    uploadSessions.delete(userId);
    ctx.reply('❌ Yuklash bekor qilindi.');
}

async function getNextMovieNumber() {
    try {
        const movies = await movieService.getAllMovies();
        if (movies.length === 0) return 1;
        
        // Get the highest code and add 1
        const maxCode = Math.max(...movies.map(m => parseInt(m.code) || 0));
        return maxCode + 1;
    } catch (error) {
        logger.error('Error getting next movie number:', error);
        return 1;
    }
}

function parseMovieDetails(text) {
    const details = {};
    const lines = text.split('\n');
    
    for (const line of lines) {
        const [key, ...valueParts] = line.split(':');
        if (key && valueParts.length > 0) {
            const value = valueParts.join(':').trim();
            const lowerKey = key.toLowerCase().trim();
            
            if (lowerKey.includes('janr') || lowerKey.includes('genre')) {
                details.genre = value;
            } else if (lowerKey.includes('yil') || lowerKey.includes('year')) {
                details.year = parseInt(value) || null;
            } else if (lowerKey.includes('davom') || lowerKey.includes('duration')) {
                details.duration = value;
            } else if (lowerKey.includes('tavsif') || lowerKey.includes('description')) {
                details.description = value;
            } else if (lowerKey.includes('trailer')) {
                details.trailer = value;
            }
        }
    }
    
    return details;
}

// Clean up old sessions (older than 10 minutes)
setInterval(() => {
    const now = Date.now();
    for (const [userId, session] of uploadSessions.entries()) {
        if (now - session.startTime > 10 * 60 * 1000) {
            uploadSessions.delete(userId);
        }
    }
}, 60000); // Check every minute
