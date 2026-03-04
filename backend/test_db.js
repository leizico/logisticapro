const { pool } = require('./db');

async function testConnection() {
    try {
        console.log('Testing database connection...');
        const [rows] = await pool.query('SELECT 1 + 1 AS solution');
        console.log('Connection successful! Solution:', rows[0].solution);

        const [users] = await pool.query('SELECT COUNT(*) as count FROM usuarios');
        console.log('Users count:', users[0].count);

        process.exit(0);
    } catch (err) {
        console.error('Database connection failed:', err.message);
        process.exit(1);
    }
}

testConnection();
