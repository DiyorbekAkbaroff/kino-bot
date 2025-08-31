export const validateMovieCode = (code) => {
    return /^\d+$/.test(code) && code.length <= 10;
};

export const validateMovieData = (movieData) => {
    const errors = [];
    
    if (!movieData.code || !validateMovieCode(movieData.code)) {
        errors.push('Kino kodi noto\'g\'ri (faqat raqamlar, maksimal 10 ta)');
    }
    
    if (!movieData.file_id || movieData.file_id.length < 10) {
        errors.push('File ID noto\'g\'ri');
    }
    
    if (!movieData.file_name || movieData.file_name.trim().length < 2) {
        errors.push('Kino nomi juda qisqa (kamida 2 ta belgi)');
    }
    
    if (movieData.year && (movieData.year < 1900 || movieData.year > new Date().getFullYear() + 5)) {
        errors.push('Yil noto\'g\'ri');
    }
    
    if (movieData.rating && (movieData.rating < 1 || movieData.rating > 5)) {
        errors.push('Reyting 1 dan 5 gacha bo\'lishi kerak');
    }
    
    return {
        isValid: errors.length === 0,
        errors
    };
};

export const sanitizeInput = (input) => {
    if (typeof input !== 'string') return '';
    
    return input
        .trim()
        .replace(/[<>]/g, '') // Remove potential HTML tags
        .substring(0, 1000); // Limit length
};

export const validateUserId = (userId) => {
    return Number.isInteger(userId) && userId > 0;
};

export const validateSearchQuery = (query) => {
    if (!query || typeof query !== 'string') return false;
    const trimmed = query.trim();
    return trimmed.length >= 2 && trimmed.length <= 100;
};
