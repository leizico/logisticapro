const { pool } = require('./db');

async function migrate() {
    const connection = await pool.getConnection();
    try {
        console.log('Iniciando migração de perfis...');

        // 1. Create perfis table
        await connection.query(`
            CREATE TABLE IF NOT EXISTS perfis (
                id INT AUTO_INCREMENT PRIMARY KEY,
                nome VARCHAR(50) NOT NULL UNIQUE,
                descricao VARCHAR(255),
                permissoes TEXT
            )
        `);
        console.log('Tabela perfis criada/verificada.');

        // 2. Insert default profiles if they don't exist
        const profiles = [
            { name: 'Administrador', desc: 'Acesso total ao sistema', permissions: '["ALL"]' },
            { name: 'Gestor', desc: 'Gerencia motoristas e entregas', permissions: '["MANAGE_DRIVERS", "MANAGE_TASKS", "VIEW_REPORTS"]' },
            { name: 'Motorista', desc: 'Visualiza e realiza entregas', permissions: '["VIEW_DASHBOARD", "EXECUTE_TASKS"]' }
        ];

        for (const p of profiles) {
            await connection.query(`
                INSERT IGNORE INTO perfis (nome, descricao, permissoes) VALUES (?, ?, ?)
            `, [p.name, p.desc, p.permissions]);
        }
        console.log('Perfis padrão inseridos.');

        // 3. Add perfil_id to usuarios
        try {
            await connection.query(`
                ALTER TABLE usuarios ADD COLUMN perfil_id INT
            `);
            console.log('Coluna perfil_id adicionada à tabela usuarios.');
        } catch (err) {
            if (err.code === 'ER_DUP_FIELDNAME') {
                console.log('Coluna perfil_id já existe.');
            } else {
                throw err;
            }
        }

        // 4. Add FK
        try {
            await connection.query(`
                ALTER TABLE usuarios ADD FOREIGN KEY (perfil_id) REFERENCES perfis(id)
            `);
            console.log('Foreign Key adicionada.');
        } catch (err) {
            // Ignore if already exists (FK naming might vary, so generic catch)
            console.log('Possível erro de FK (pode já existir):', err.message);
        }

        // 5. Migrate existing roles
        // MANAGER -> Gestor
        await connection.query(`
            UPDATE usuarios u
            JOIN perfis p ON p.nome = 'Gestor'
            SET u.perfil_id = p.id
            WHERE u.funcao = 'ADMIN' OR u.funcao = 'MANAGER'
        `); // Assuming ADMIN is mapped to Gestor or Admin

        // DRIVER -> Motorista
        await connection.query(`
            UPDATE usuarios u
            JOIN perfis p ON p.nome = 'Motorista'
            SET u.perfil_id = p.id
            WHERE u.funcao = 'DRIVER'
        `);

        // Also map real 'ADMIN' if exists to Administrador
        await connection.query(`
            UPDATE usuarios u
            JOIN perfis p ON p.nome = 'Administrador'
            SET u.perfil_id = p.id
            WHERE u.funcao = 'ADMIN'
        `);

        console.log('Usuários migrados para os novos perfis.');

    } catch (err) {
        console.error('Erro na migração:', err);
    } finally {
        connection.release();
        process.exit();
    }
}

migrate();
