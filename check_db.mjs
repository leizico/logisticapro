import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { pool } = require('./backend/db.js');

async function checkDatabase() {
    try {
        // Check table structure
        console.log('📋 Estrutura da tabela usuarios:');
        const [columns] = await pool.query('DESCRIBE usuarios');
        console.table(columns);

        // Check existing users
        console.log('\n👥 Usuários existentes:');
        const [users] = await pool.query('SELECT id, nome, funcao, placa_veiculo FROM usuarios LIMIT 10');
        console.table(users);

        await pool.end();
        process.exit(0);
    } catch (error) {
        console.error('❌ Erro:', error);
        process.exit(1);
    }
}

checkDatabase();
