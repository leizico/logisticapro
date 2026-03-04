const { pool } = require('./db');

async function fixNotificationSchema() {
    console.log('Fixing notifications schema...');
    const connection = await pool.getConnection();
    try {
        // 1. Drop Foreign Key on usuario_id in notificacoes
        // The error message explicitly named it 'notificacoes_ibfk_1'
        try {
            console.log('Dropping Foreign Key: notificacoes_ibfk_1');
            await connection.query('ALTER TABLE notificacoes DROP FOREIGN KEY notificacoes_ibfk_1');
        } catch (e) {
            console.log('Foreign key might already be dropped or named differently:', e.message);
            // Fallback: Try to find it if name differs
            const [fks] = await connection.query(`
                SELECT CONSTRAINT_NAME 
                FROM information_schema.KEY_COLUMN_USAGE 
                WHERE TABLE_NAME = 'notificacoes' 
                AND COLUMN_NAME = 'usuario_id' 
                AND TABLE_SCHEMA = 'logistica_pro';
            `);
            if (fks.length > 0) {
                const fkName = fks[0].CONSTRAINT_NAME;
                console.log(`Found alternative FK name: ${fkName}. Dropping...`);
                await connection.query(`ALTER TABLE notificacoes DROP FOREIGN KEY ${fkName}`);
            }
        }

        // 2. Change usuario_id to VARCHAR(255)
        console.log('Modifying usuario_id column to VARCHAR(255)...');
        await connection.query('ALTER TABLE notificacoes MODIFY COLUMN usuario_id VARCHAR(255)');

        console.log('Notifications schema fixed!');

    } catch (err) {
        console.error('Error fixing schema:', err);
    } finally {
        connection.release();
        process.exit();
    }
}

fixNotificationSchema();
