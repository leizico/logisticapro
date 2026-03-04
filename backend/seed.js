const { pool } = require('./db');

async function seed() {
    console.log('Iniciando seed do banco de dados...');

    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        // Limpa tabelas existentes (opcional)
        // console.log('Limpando usuários...');
        // await connection.query('DELETE FROM usuarios');

        // Verifica se já existem usuários
        const [rows] = await connection.query('SELECT COUNT(*) as count FROM usuarios');
        if (rows[0].count > 0) {
            console.log('Usuários já existem. Pulando inserção.');
            const [users] = await connection.query('SELECT * FROM usuarios');
            console.table(users);
        } else {
            console.log('Inserindo usuários...');

            // Gestor
            await connection.query('INSERT INTO usuarios (nome, funcao) VALUES (?, ?)', ['Wilson Gerente', 'ADMIN']);

            // Motoristas
            await connection.query('INSERT INTO usuarios (nome, placa_veiculo, funcao) VALUES (?, ?, ?)', ['João Silva', 'ABC-1234', 'MOTORISTA']);
            await connection.query('INSERT INTO usuarios (nome, placa_veiculo, funcao) VALUES (?, ?, ?)', ['Maria Oliveira', 'XYZ-9876', 'MOTORISTA']);
            await connection.query('INSERT INTO usuarios (nome, placa_veiculo, funcao) VALUES (?, ?, ?)', ['Carlos Pereira', 'DEF-5678', 'MOTORISTA']);

            console.log('Usuários inseridos com sucesso!');

            const [users] = await connection.query('SELECT * FROM usuarios');
            console.table(users);
        }

        await connection.commit();
        console.log('Seed concluído com sucesso.');
    } catch (err) {
        await connection.rollback();
        console.error('Erro ao executar seed:', err);
    } finally {
        connection.release();
        process.exit();
    }
}

seed();
