const { pool } = require('./db');

async function addDeliveryTimeColumns() {
    try {
        console.log('🔄 Adicionando colunas de tempo de entrega...');

        // Check if columns already exist
        const [columns] = await pool.query(`
            SELECT COLUMN_NAME 
            FROM INFORMATION_SCHEMA.COLUMNS 
            WHERE TABLE_SCHEMA = 'logistica_pro' 
            AND TABLE_NAME = 'tarefas' 
            AND COLUMN_NAME IN ('inicio_entrega', 'fim_entrega', 'tempo_entrega_minutos')
        `);

        const existingColumns = columns.map(c => c.COLUMN_NAME);

        if (!existingColumns.includes('inicio_entrega')) {
            await pool.query('ALTER TABLE tarefas ADD COLUMN inicio_entrega DATETIME NULL');
            console.log('✅ Coluna inicio_entrega adicionada');
        } else {
            console.log('ℹ️  Coluna inicio_entrega já existe');
        }

        if (!existingColumns.includes('fim_entrega')) {
            await pool.query('ALTER TABLE tarefas ADD COLUMN fim_entrega DATETIME NULL');
            console.log('✅ Coluna fim_entrega adicionada');
        } else {
            console.log('ℹ️  Coluna fim_entrega já existe');
        }

        if (!existingColumns.includes('tempo_entrega_minutos')) {
            await pool.query('ALTER TABLE tarefas ADD COLUMN tempo_entrega_minutos INT NULL');
            console.log('✅ Coluna tempo_entrega_minutos adicionada');
        } else {
            console.log('ℹ️  Coluna tempo_entrega_minutos já existe');
        }

        console.log('✅ Migração concluída com sucesso!');
        process.exit(0);
    } catch (error) {
        console.error('❌ Erro ao adicionar colunas:', error.message);
        process.exit(1);
    }
}

addDeliveryTimeColumns();
