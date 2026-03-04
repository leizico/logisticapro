const fs = require('fs');
const path = require('path');
const { pool } = require('./db');

async function migrate() {
    console.log('Running Load Manifest migration...');
    try {
        const sql = fs.readFileSync(path.join(__dirname, 'add_load_manifest_table.sql'), 'utf8');
        await pool.query(sql);
        console.log('Migration successful: manifestos_carga table created.');
    } catch (err) {
        console.error('Migration failed:', err);
    } finally {
        process.exit();
    }
}

migrate();
