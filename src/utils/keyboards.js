import { Markup } from 'telegraf';

// Main menu keyboard
export const mainMenuKeyboard = () => {
    return Markup.inlineKeyboard([
        [
            Markup.button.callback('🔍 Qidirish', 'search'),
            Markup.button.callback('🎲 Tasodifiy', 'random')
        ],
        [
            Markup.button.callback('🔥 TOP kinolar', 'top'),
            Markup.button.callback('🆕 Yangi kinolar', 'new')
        ],
        [
            Markup.button.callback('❤️ Sevimlilar', 'favorites'),
            Markup.button.callback('📊 Statistika', 'stats')
        ],
        [
            Markup.button.callback('ℹ️ Yordam', 'help')
        ]
    ]);
};

// Search type keyboard
export const searchTypeKeyboard = () => {
    return Markup.inlineKeyboard([
        [
            Markup.button.callback('🔢 Kod bo\'yicha', 'search_code'),
            Markup.button.callback('📝 Nom bo\'yicha', 'search_name')
        ],
        [
            Markup.button.callback('🎭 Janr bo\'yicha', 'search_genre'),
            Markup.button.callback('📅 Yil bo\'yicha', 'search_year')
        ],
        [
            Markup.button.callback('🔙 Orqaga', 'back_main')
        ]
    ]);
};

// Movie actions keyboard
export const movieActionsKeyboard = (movieCode, isFavorite = false) => {
    const favoriteText = isFavorite ? '💔 Sevimlilardan o\'chirish' : '❤️ Sevimlilarga qo\'shish';
    const favoriteAction = isFavorite ? 'remove_favorite' : 'add_favorite';
    
    return Markup.inlineKeyboard([
        [
            Markup.button.callback('⭐ 1', `rate_${movieCode}_1`),
            Markup.button.callback('⭐ 2', `rate_${movieCode}_2`),
            Markup.button.callback('⭐ 3', `rate_${movieCode}_3`),
            Markup.button.callback('⭐ 4', `rate_${movieCode}_4`),
            Markup.button.callback('⭐ 5', `rate_${movieCode}_5`)
        ],
        [
            Markup.button.callback(favoriteText, `${favoriteAction}_${movieCode}`)
        ],
        [
            Markup.button.callback('📤 Ulashish', `share_${movieCode}`),
            Markup.button.callback('💬 Izoh qoldirish', `comment_${movieCode}`)
        ],
        [
            Markup.button.callback('🔙 Bosh menyu', 'back_main')
        ]
    ]);
};

// Channel subscription keyboard
export const channelKeyboard = (channelLink) => {
    return Markup.inlineKeyboard([
        [
            Markup.button.url('📢 Kanalga obuna bo\'lish', channelLink)
        ],
        [
            Markup.button.callback('✅ Tekshirish', 'check_subscription')
        ]
    ]);
};

// Admin main keyboard
export const adminMainKeyboard = () => {
    return Markup.inlineKeyboard([
        [
            Markup.button.callback('🎬 Kino boshqaruvi', 'admin_movies'),
            Markup.button.callback('👥 Foydalanuvchilar', 'admin_users')
        ],
        [
            Markup.button.callback('📊 Statistika', 'admin_stats'),
            Markup.button.callback('📢 Xabarlar', 'admin_messages')
        ],
        [
            Markup.button.callback('⚙️ Sozlamalar', 'admin_settings'),
            Markup.button.callback('🔧 Texnik', 'admin_technical')
        ],
        [
            Markup.button.callback('📈 Analitika', 'admin_analytics'),
            Markup.button.callback('🛡️ Xavfsizlik', 'admin_security')
        ],
        [
            Markup.button.callback('🔙 Bosh menyu', 'back_main')
        ]
    ]);
};

// Admin movies management keyboard
export const adminMoviesKeyboard = () => {
    return Markup.inlineKeyboard([
        [
            Markup.button.callback('📤 Kanaldan yuklash', 'admin_channel_upload'),
            Markup.button.callback('➕ Qo\'lda qo\'shish', 'admin_add_movie')
        ],
        [
            Markup.button.callback('📋 Kinolar ro\'yxati', 'admin_list_movies'),
            Markup.button.callback('✏️ Kino tahrirlash', 'admin_edit_movie')
        ],
        [
            Markup.button.callback('🔍 Kino qidirish', 'admin_search_movie'),
            Markup.button.callback('🗑 Kino o\'chirish', 'admin_delete_movie')
        ],
        [
            Markup.button.callback('🏷️ Janr boshqaruvi', 'admin_genres'),
            Markup.button.callback('📅 Yil bo\'yicha', 'admin_by_year')
        ],
        [
            Markup.button.callback('🔙 Admin panel', 'admin_main')
        ]
    ]);
};

// Admin users management keyboard
export const adminUsersKeyboard = () => {
    return Markup.inlineKeyboard([
        [
            Markup.button.callback('👥 Barcha foydalanuvchilar', 'admin_all_users'),
            Markup.button.callback('🟢 Aktiv foydalanuvchilar', 'admin_active_users')
        ],
        [
            Markup.button.callback('🔴 Nofaol foydalanuvchilar', 'admin_inactive_users'),
            Markup.button.callback('🆕 Yangi foydalanuvchilar', 'admin_new_users')
        ],
        [
            Markup.button.callback('🚫 Bloklangan', 'admin_blocked_users'),
            Markup.button.callback('👑 VIP foydalanuvchilar', 'admin_vip_users')
        ],
        [
            Markup.button.callback('📊 Foydalanuvchi statistikasi', 'admin_user_stats'),
            Markup.button.callback('🔍 Foydalanuvchi qidirish', 'admin_search_user')
        ],
        [
            Markup.button.callback('🔙 Admin panel', 'admin_main')
        ]
    ]);
};

// Admin statistics keyboard
export const adminStatsKeyboard = () => {
    return Markup.inlineKeyboard([
        [
            Markup.button.callback('📈 Umumiy statistika', 'admin_general_stats'),
            Markup.button.callback('👥 Foydalanuvchi statistikasi', 'admin_detailed_user_stats')
        ],
        [
            Markup.button.callback('🎬 Kino statistikasi', 'admin_detailed_movie_stats'),
            Markup.button.callback('⭐ Reyting statistikasi', 'admin_rating_stats')
        ],
        [
            Markup.button.callback('❤️ Sevimlilar statistikasi', 'admin_favorites_stats'),
            Markup.button.callback('🔍 Qidiruv statistikasi', 'admin_search_stats')
        ],
        [
            Markup.button.callback('📅 Kunlik hisobot', 'admin_daily_report'),
            Markup.button.callback('📊 Haftalik hisobot', 'admin_weekly_report')
        ],
        [
            Markup.button.callback('🔙 Admin panel', 'admin_main')
        ]
    ]);
};

// Admin messages keyboard
export const adminMessagesKeyboard = () => {
    return Markup.inlineKeyboard([
        [
            Markup.button.callback('📢 Umumiy xabar', 'admin_broadcast_all'),
            Markup.button.callback('🎯 Maqsadli xabar', 'admin_targeted_message')
        ],
        [
            Markup.button.callback('🟢 Aktiv foydalanuvchilarga', 'admin_message_active'),
            Markup.button.callback('🆕 Yangi foydalanuvchilarga', 'admin_message_new')
        ],
        [
            Markup.button.callback('📋 Xabar shablonlari', 'admin_message_templates'),
            Markup.button.callback('⏰ Rejalashtirilgan xabar', 'admin_scheduled_message')
        ],
        [
            Markup.button.callback('📊 Xabar statistikasi', 'admin_message_stats'),
            Markup.button.callback('📝 Xabar tarixi', 'admin_message_history')
        ],
        [
            Markup.button.callback('🔙 Admin panel', 'admin_main')
        ]
    ]);
};

// Admin settings keyboard
export const adminSettingsKeyboard = () => {
    return Markup.inlineKeyboard([
        [
            Markup.button.callback('🤖 Bot sozlamalari', 'admin_bot_settings'),
            Markup.button.callback('📢 Kanal sozlamalari', 'admin_channel_settings')
        ],
        [
            Markup.button.callback('🎨 UI sozlamalari', 'admin_ui_settings'),
            Markup.button.callback('👨‍💼 Admin sozlamalari', 'admin_admin_settings')
        ],
        [
            Markup.button.callback('📊 Statistika sozlamalari', 'admin_stats_settings'),
            Markup.button.callback('💾 Backup sozlamalari', 'admin_backup_settings')
        ],
        [
            Markup.button.callback('🔄 Restore sozlamalari', 'admin_restore_settings')
        ],
        [
            Markup.button.callback('🔙 Orqaga', 'admin_panel')
        ]
    ]);
};

// Channel management keyboard
export const channelManagementKeyboard = () => {
    return Markup.inlineKeyboard([
        [
            Markup.button.callback('➕ Kanal qo\'shish', 'add_channel'),
            Markup.button.callback('➖ Kanal o\'chirish', 'remove_channel')
        ],
        [
            Markup.button.callback('🔄 Majburiy obuna', 'toggle_subscription'),
            Markup.button.callback('📋 Kanallar ro\'yxati', 'list_channels')
        ],
        [
            Markup.button.callback('🔙 Orqaga', 'admin_channel_settings')
        ]
    ]);
};

// Admin technical keyboard
export const adminTechnicalKeyboard = () => {
    return Markup.inlineKeyboard([
        [
            Markup.button.callback('🖥️ Server holati', 'admin_server_status'),
            Markup.button.callback('💾 Ma\'lumotlar bazasi', 'admin_database_status')
        ],
        [
            Markup.button.callback('📋 Loglar', 'admin_logs'),
            Markup.button.callback('🔧 Xatolarni tuzatish', 'admin_debug')
        ],
        [
            Markup.button.callback('🚀 Bot qayta ishga tushirish', 'admin_restart'),
            Markup.button.callback('🧹 Tozalash', 'admin_cleanup')
        ],
        [
            Markup.button.callback('📊 Ishlash ko\'rsatkichlari', 'admin_performance'),
            Markup.button.callback('🔍 Tizim tekshiruvi', 'admin_system_check')
        ],
        [
            Markup.button.callback('🔙 Admin panel', 'admin_main')
        ]
    ]);
};

// Admin analytics keyboard
export const adminAnalyticsKeyboard = () => {
    return Markup.inlineKeyboard([
        [
            Markup.button.callback('📈 Foydalanish analitikasi', 'admin_usage_analytics'),
            Markup.button.callback('🎬 Kino analitikasi', 'admin_movie_analytics')
        ],
        [
            Markup.button.callback('🔍 Qidiruv analitikasi', 'admin_search_analytics'),
            Markup.button.callback('⭐ Reyting analitikasi', 'admin_rating_analytics')
        ],
        [
            Markup.button.callback('📊 Trend analizi', 'admin_trend_analysis'),
            Markup.button.callback('🎯 Foydalanuvchi xatti-harakati', 'admin_user_behavior')
        ],
        [
            Markup.button.callback('📅 Vaqt bo\'yicha analiz', 'admin_time_analysis'),
            Markup.button.callback('🏆 TOP ko\'rsatkichlar', 'admin_top_metrics')
        ],
        [
            Markup.button.callback('🔙 Admin panel', 'admin_main')
        ]
    ]);
};

// Admin security keyboard
export const adminSecurityKeyboard = () => {
    return Markup.inlineKeyboard([
        [
            Markup.button.callback('🚫 Foydalanuvchini bloklash', 'admin_block_user'),
            Markup.button.callback('✅ Blokdan chiqarish', 'admin_unblock_user')
        ],
        [
            Markup.button.callback('🔍 Shubhali faollik', 'admin_suspicious_activity'),
            Markup.button.callback('📊 Xavfsizlik hisoboti', 'admin_security_report')
        ],
        [
            Markup.button.callback('🛡️ Spam himoyasi', 'admin_spam_protection'),
            Markup.button.callback('🔐 Ruxsatlar', 'admin_permissions')
        ],
        [
            Markup.button.callback('📝 Xavfsizlik loglari', 'admin_security_logs'),
            Markup.button.callback('⚠️ Ogohlantirishlar', 'admin_warnings')
        ],
        [
            Markup.button.callback('🔙 Admin panel', 'admin_main')
        ]
    ]);
};

// Legacy admin keyboard (keep for compatibility)
export const adminKeyboard = () => {
    return adminMainKeyboard();
};

// Pagination keyboard
export const paginationKeyboard = (currentPage, totalPages, action) => {
    const buttons = [];
    
    if (currentPage > 1) {
        buttons.push(Markup.button.callback('⬅️ Oldingi', `${action}_${currentPage - 1}`));
    }
    
    buttons.push(Markup.button.callback(`${currentPage}/${totalPages}`, 'current_page'));
    
    if (currentPage < totalPages) {
        buttons.push(Markup.button.callback('Keyingi ➡️', `${action}_${currentPage + 1}`));
    }
    
    return Markup.inlineKeyboard([
        buttons,
        [Markup.button.callback('🔙 Orqaga', 'back_main')]
    ]);
};

// Movie list keyboard
export const movieListKeyboard = (movies, page = 1, itemsPerPage = 10) => {
    const startIndex = (page - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const pageMovies = movies.slice(startIndex, endIndex);
    
    const buttons = pageMovies.map(movie => [
        Markup.button.callback(`🎬 ${movie.file_name}`, `movie_${movie.code}`)
    ]);
    
    // Add pagination if needed
    if (movies.length > itemsPerPage) {
        const totalPages = Math.ceil(movies.length / itemsPerPage);
        const paginationButtons = [];
        
        if (page > 1) {
            paginationButtons.push(Markup.button.callback('⬅️', `page_${page - 1}`));
        }
        
        paginationButtons.push(Markup.button.callback(`${page}/${totalPages}`, 'current_page'));
        
        if (page < totalPages) {
            paginationButtons.push(Markup.button.callback('➡️', `page_${page + 1}`));
        }
        
        buttons.push(paginationButtons);
    }
    
    buttons.push([Markup.button.callback('🔙 Bosh menyu', 'back_main')]);
    
    return Markup.inlineKeyboard(buttons);
};

// Confirmation keyboard
export const confirmationKeyboard = (action, data) => {
    return Markup.inlineKeyboard([
        [
            Markup.button.callback('✅ Ha', `confirm_${action}_${data}`),
            Markup.button.callback('❌ Yo\'q', `cancel_${action}`)
        ]
    ]);
};

// Rating display
export const getRatingStars = (rating) => {
    const stars = '⭐'.repeat(Math.floor(rating));
    const halfStar = rating % 1 >= 0.5 ? '✨' : '';
    const emptyStars = '☆'.repeat(5 - Math.floor(rating) - (halfStar ? 1 : 0));
    return stars + halfStar + emptyStars;
};
