const { pool } = require('./db');
const bcrypt = require('bcrypt');

async function createTestUser() {
    try {
        // Create an admin/manager user
        const adminId = 'admin';
        const adminPassword = await bcrypt.hash('123456', 10);

        // Check if user exists
        const [existing] = await pool.query('SELECT * FROM usuarios WHERE id = ?', [adminId]);

        if (existing.length > 0) {
            console.log('✅ Usuário admin já existe');
            console.log('ID: admin');
            console.log('Senha: 123456');
        } else {
            await pool.query(
                'INSERT INTO usuarios (id, nome, funcao, senha, placa_veiculo) VALUES (?, ?, ?, ?, ?)',
                [adminId, 'Administrador', 'ADMIN', adminPassword, null]
            );
            console.log('✅ Usuário admin criado com sucesso!');
            console.log('ID: admin');
            console.log('Senha: 123456');
        }

        // Create a driver user
        const driverId = 'motorista1';
        const driverPassword = await bcrypt.hash('123456', 10);

        const [existingDriver] = await pool.query('SELECT * FROM usuarios WHERE id = ?', [driverId]);

        if (existingDriver.length > 0) {
            console.log('✅ Usuário motorista1 já existe');
            console.log('ID: motorista1');
            console.log('Senha: 123456');
        } else {
            await pool.query(
                'INSERT INTO usuarios (id, nome, funcao, senha, placa_veiculo) VALUES (?, ?, ?, ?, ?)',
                [driverId, 'Carlos Silva', 'DRIVER', driverPassword, 'ABC-1234']
            );
            console.log('✅ Usuário motorista1 criado com sucesso!');
            console.log('ID: motorista1');
            console.log('Senha: 123456');
            console.log('Placa: ABC-1234');
        }

        process.exit(0);
    } catch (error) {
        console.error('❌ Erro ao criar usuários:', error);
        process.exit(1);
    }
}

createTestUser();
