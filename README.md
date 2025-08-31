# 🎬 Professional Kino Bot

Professional Telegram bot for movie sharing with modern inline keyboards, ratings, favorites, and advanced features.

## ✨ Features

### 🎯 Core Features
- **Movie Search**: Search by code or name
- **Inline Keyboards**: Modern, interactive button interface
- **Ratings System**: 5-star rating system with averages
- **Favorites**: Personal movie favorites list
- **View Tracking**: Movie view counters
- **Random Movies**: Discover random content

### 👨‍💼 Admin Features
- **Movie Management**: Add, delete, list movies
- **Enhanced Movie Data**: Genre, year, duration, description
- **Broadcasting**: Send messages to all users
- **Statistics**: Detailed bot analytics
- **User Management**: Track user activity

### 🛡️ Professional Features
- **Error Handling**: Comprehensive error management
- **Logging**: Winston-based logging system
- **Input Validation**: Secure input sanitization
- **Channel Subscription**: Optional channel membership check
- **Activity Tracking**: User interaction analytics

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- PostgreSQL 12+
- Telegram Bot Token

### Installation

1. **Clone and install dependencies:**
```bash
git clone <repository-url>
cd kino-bot
npm install
```

2. **Database setup:**
```bash
# Create database
createdb kino_bot

# Run migrations
psql -d kino_bot -f src/db/migrations/001_create_initial_tables.sql
psql -d kino_bot -f src/db/migrations/002_add_new_tables.sql
```

3. **Environment configuration:**
```bash
cp .env.example .env
# Edit .env with your settings
```

4. **Start the bot:**
```bash
npm start          # Production
npm run dev        # Development with auto-reload
```

## ⚙️ Configuration

### Environment Variables

```env
# Bot Configuration
BOT_TOKEN=your_bot_token_here
NODE_ENV=development

# Database
DB_HOST=localhost
DB_PORT=5432
DB_USER=kino_user
DB_PASSWORD=your_password
DB_NAME=kino_bot

# Admin & Channel
ADMIN_IDS=123456789,987654321
CHANNEL_ID=@your_channel
CHANNEL_LINK=https://t.me/your_channel
```

## 📱 Usage

### User Commands
- `/start` - Start the bot with main menu
- `/help` - Show help information
- `/random` - Get a random movie
- `123` - Search by movie code
- `Avatar` - Search by movie name

### Admin Commands
- `/add <code> <file_id> <name> [genre] [year] [duration]` - Add movie
- `/delete <code>` - Delete movie
- `/list` - List all movies
- `/stats` - Show statistics
- `/broadcast <message>` - Send message to all users

### Interactive Features
- **Main Menu**: Access all features via inline buttons
- **Movie Actions**: Rate, favorite, share movies
- **Search Options**: Multiple search methods
- **Pagination**: Navigate through large lists

## 🏗️ Architecture

```
src/
├── bot/
│   ├── handlers/          # Message and callback handlers
│   ├── middlewares/       # Authentication and error handling
│   └── bot.js            # Main bot configuration
├── config/               # Database and environment config
├── constants/            # Messages and constants
├── db/
│   └── migrations/       # Database schema migrations
├── services/             # Business logic services
└── utils/               # Utilities and helpers
```

### Database Schema

**Tables:**
- `users` - User information
- `data` - Movie data with metadata
- `favorites` - User favorite movies
- `ratings` - Movie ratings
- `comments` - Movie comments
- `user_activity` - Activity tracking

## 🎨 Inline Keyboards

### Main Menu
```
🔍 Qidirish    🎲 Tasodifiy
🔥 TOP kinolar  🆕 Yangi kinolar
❤️ Sevimlilar   📊 Statistika
      ℹ️ Yordam
```

### Movie Actions
```
⭐ 1  ⭐ 2  ⭐ 3  ⭐ 4  ⭐ 5
    ❤️ Sevimlilarga qo'shish
📤 Ulashish    💬 Izoh qoldirish
        🔙 Bosh menyu
```

## 🔧 Development

### Adding New Features

1. **Create service:**
```javascript
// src/services/newService.js
import pool from "../config/db.js";
import logger from "../utils/logger.js";

class NewService {
    async newMethod() {
        // Implementation
    }
}

export default new NewService();
```

2. **Create handler:**
```javascript
// src/bot/handlers/newHandler.js
import newService from "../../services/newService.js";

export default async (ctx) => {
    // Handler logic
};
```

3. **Add to bot:**
```javascript
// src/bot/bot.js
import newHandler from "./handlers/newHandler.js";
bot.command("new", newHandler);
```

### Database Migrations

Create new migration files in `src/db/migrations/` with incremental numbers:

```sql
-- 003_add_new_feature.sql
CREATE TABLE IF NOT EXISTS new_table (
    id SERIAL PRIMARY KEY,
    -- columns
);
```

## 📊 Monitoring

### Logs
- Application logs: `logs/app.log`
- Error tracking with Winston
- User activity logging

### Statistics
- User count and activity
- Movie views and ratings
- Popular content tracking

## 🛡️ Security

- **Input Validation**: All inputs sanitized
- **SQL Injection**: Parameterized queries
- **Error Handling**: No sensitive data exposure
- **Admin Protection**: Multi-admin support
- **Rate Limiting**: Built-in Telegram limits

## 🚀 Deployment

### Production Setup

1. **Environment:**
```bash
NODE_ENV=production
```

2. **Process Manager:**
```bash
npm install -g pm2
pm2 start src/index.js --name kino-bot
pm2 save
pm2 startup
```

3. **Database Backup:**
```bash
pg_dump kino_bot > backup.sql
```

## 🤝 Contributing

1. Fork the repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open Pull Request

## 📄 License

This project is licensed under the ISC License.

## 🆘 Support

For support and questions:
- Create an issue on GitHub
- Contact: [Your contact information]

---

**Made with ❤️ for the Telegram community**
