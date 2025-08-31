import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import pool from '../../config/db.js';
import logger from '../../utils/logger.js';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function runMigrations() {
    try {
        // Create migrations table if it doesn't exist
        await pool.query(`
            CREATE TABLE IF NOT EXISTS migrations (
                id SERIAL PRIMARY KEY,
                filename VARCHAR(255) NOT NULL UNIQUE,
                executed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // Get list of migration files
        const migrationFiles = fs.readdirSync(__dirname)
            .filter(file => file.endsWith('.sql'))
            .sort();

        console.log(`Found ${migrationFiles.length} migration files`);

        for (const file of migrationFiles) {
            // Check if migration has already been run
            const { rows } = await pool.query(
                'SELECT id FROM migrations WHERE filename = $1',
                [file]
            );

            if (rows.length > 0) {
                console.log(`✓ Migration ${file} already executed`);
                continue;
            }

            console.log(`Running migration: ${file}`);

            // Read and execute migration
            const migrationPath = path.join(__dirname, file);
            const migrationSQL = fs.readFileSync(migrationPath, 'utf8');

            await pool.query(migrationSQL);

            // Record migration as executed
            await pool.query(
                'INSERT INTO migrations (filename) VALUES ($1)',
                [file]
            );

            console.log(`✓ Migration ${file} completed successfully`);
        }

        console.log('All migrations completed successfully!');
        
    } catch (error) {
        console.error('Migration error:', error);
        logger.error('Migration error:', error);
        process.exit(1);
    } finally {
        await pool.end();
    }
}

runMigrations();
