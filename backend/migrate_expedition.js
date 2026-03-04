const fs = require('fs');
const path = require('path');
const { pool } = require('./db');

async function migrate() {
    console.log('Running Expedition Status migration...');
    try {
        const sql = fs.readFileSync(path.join(__dirname, 'add_expedition_status_column.sql'), 'utf8');
        await pool.query(sql);
        console.log('Migration successful: status_expedicao column added.');
    } catch (err) {
        // Ignore duplicate column error
        if (err.code === 'ER_DUP_FIELDNAME') {
            console.log('Column status_expedicao already exists.');
        } else {
            console.error('Migration failed:', err);
        }
    } finally {
        process.exit();
    }
}

migrate();
