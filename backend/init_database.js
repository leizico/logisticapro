const { pool } = require('./db');
const fs = require('fs');
const path = require('path');

async function initDatabase() {
    const connection = await pool.getConnection();
    try {
        console.log('🔄 Inicializando banco de dados...');

        // 1. Read and execute base schema
        const schemaSQL = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
        const statements = schemaSQL.split(';').filter(s => s.trim().length > 0);
        
        for (const statement of statements) {
            if (statement.trim()) {
                try {
                    await connection.query(statement);
                } catch (err) {
                    // Ignore errors for IF NOT EXISTS cases
                    if (!err.message.includes('already exists') && 
                        !err.message.includes('Duplicate column') &&
                        !err.message.includes('Duplicate key')) {
                        console.warn('Warning executing statement:', err.message);
                    }
                }
            }
        }

        // 2. Add perfil_id column if it doesn't exist
        try {
            await connection.query('ALTER TABLE usuarios ADD COLUMN perfil_id INT');
            console.log('✅ Coluna perfil_id adicionada');
        } catch (err) {
            if (err.code === 'ER_DUP_FIELDNAME') {
                console.log('ℹ️  Coluna perfil_id já existe');
            } else {
                throw err;
            }
        }

        // 3. Add foreign key if it doesn't exist
        try {
            // Check if FK already exists
            const [fks] = await connection.query(`
                SELECT CONSTRAINT_NAME 
                FROM information_schema.KEY_COLUMN_USAGE 
                WHERE TABLE_NAME = 'usuarios' 
                AND COLUMN_NAME = 'perfil_id' 
                AND TABLE_SCHEMA = 'logistica_pro'
            `);
            
            if (fks.length === 0) {
                await connection.query(`
                    ALTER TABLE usuarios 
                    ADD CONSTRAINT fk_usuario_perfil 
                    FOREIGN KEY (perfil_id) REFERENCES perfis(id)
                `);
                console.log('✅ Foreign Key fk_usuario_perfil adicionada');
            } else {
                console.log('ℹ️  Foreign Key fk_usuario_perfil já existe');
            }
        } catch (err) {
            console.warn('⚠️  Erro ao adicionar FK (pode já existir):', err.message);
        }

        // 4. Insert default profiles
        await connection.query(`
            INSERT IGNORE INTO perfis (nome, descricao, permissoes) VALUES
            ('Administrador', 'Acesso total ao sistema', '["ALL"]'),
            ('Gestor', 'Gerencia motoristas e entregas', '["MANAGE_DRIVERS", "MANAGE_TASKS", "VIEW_REPORTS"]'),
            ('Motorista', 'Visualiza e realiza entregas', '["VIEW_DASHBOARD", "EXECUTE_TASKS"]')
        `);
        console.log('✅ Perfis padrão inseridos');

        console.log('✅ Banco de dados inicializado com sucesso!');
    } catch (err) {
        console.error('❌ Erro ao inicializar banco de dados:', err);
        throw err;
    } finally {
        connection.release();
    }
}

// Run if called directly
if (require.main === module) {
    initDatabase()
        .then(() => {
            console.log('✅ Inicialização concluída');
            process.exit(0);
        })
        .catch((err) => {
            console.error('❌ Erro fatal:', err);
            process.exit(1);
        });
}

module.exports = { initDatabase };
