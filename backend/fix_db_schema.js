const { pool } = require('./db');

async function fixSchema() {
    console.log('Fixing database schema permissions...');
    const connection = await pool.getConnection();
    try {
        // 1. Drop Foreign Key on motorista_id if it exists to allow generic string IDs
        // finding the constraint name is tricky in raw SQL without querying information_schema
        // But we can try to modify the column which might fail if FK exists.

        // Let's rely on information_schema to find the FK name
        const [fks] = await connection.query(`
            SELECT CONSTRAINT_NAME 
            FROM information_schema.KEY_COLUMN_USAGE 
            WHERE TABLE_NAME = 'tarefas' 
            AND COLUMN_NAME = 'motorista_id' 
            AND TABLE_SCHEMA = 'logistica_pro';
        `);

        if (fks.length > 0) {
            const fkName = fks[0].CONSTRAINT_NAME;
            console.log(`Dropping Foreign Key: ${fkName}`);
            await connection.query(`ALTER TABLE tarefas DROP FOREIGN KEY ${fkName}`);
        }

        // 2. Change motorista_id to VARCHAR(255) to accept 'driver1', 'driver-uuid', etc.
        console.log('Modifying motorista_id column to VARCHAR(255)...');
        await connection.query('ALTER TABLE tarefas MODIFY COLUMN motorista_id VARCHAR(255)');

        // 3. Also fix usuario_id in notificacoes if needed, but let's stick to tasks first.

        console.log('Schema fixed! Tasks with string driver IDs can now be saved.');

    } catch (err) {
        console.error('Error fixing schema:', err);
    } finally {
        connection.release();
        process.exit();
    }
}

fixSchema();
