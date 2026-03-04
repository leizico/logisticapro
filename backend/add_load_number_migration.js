const { pool } = require('./db');

async function addLoadNumberColumn() {
    try {
        console.log('🔄 Adicionando coluna numero_carga...');

        // Check if column already exists
        const [columns] = await pool.query(`
            SELECT COLUMN_NAME 
            FROM INFORMATION_SCHEMA.COLUMNS 
            WHERE TABLE_SCHEMA = 'logistica_pro' 
            AND TABLE_NAME = 'tarefas' 
            AND COLUMN_NAME = 'numero_carga'
        `);

        if (columns.length === 0) {
            await pool.query('ALTER TABLE tarefas ADD COLUMN numero_carga VARCHAR(100) NULL');
            console.log('✅ Coluna numero_carga adicionada');

            // Create index
            await pool.query('CREATE INDEX idx_numero_carga ON tarefas(numero_carga)');
            console.log('✅ Índice idx_numero_carga criado');
        } else {
            console.log('ℹ️  Coluna numero_carga já existe');
        }

        console.log('✅ Migração concluída com sucesso!');
        process.exit(0);
    } catch (error) {
        console.error('❌ Erro ao adicionar coluna:', error.message);
        process.exit(1);
    }
}

addLoadNumberColumn();
