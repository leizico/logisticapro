const mysql = require('mysql2/promise');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

async function migrate() {
    try {
        console.log('Adding senha column to usuarios table...');

        // Check if column exists
        const [columns] = await pool.query("SHOW COLUMNS FROM usuarios LIKE 'senha'");

        if (columns.length === 0) {
            await pool.query("ALTER TABLE usuarios ADD COLUMN senha VARCHAR(255) DEFAULT '123456'");
            console.log('Column senha added successfully with default value "123456".');
        } else {
            console.log('Column senha already exists.');
        }

        console.log('Migration complete.');
    } catch (err) {
        console.error('Migration failed:', err);
    } finally {
        await pool.end();
    }
}

migrate();
