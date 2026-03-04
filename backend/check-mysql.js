const mysql = require('mysql2/promise');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

console.log('========================================');
console.log('  Diagnóstico de Conexão MySQL');
console.log('========================================\n');

console.log('📋 Configurações carregadas do .env:');
console.log('  Host:', process.env.DB_HOST || 'localhost');
console.log('  User:', process.env.DB_USER || 'root');
console.log('  Database:', process.env.DB_NAME || 'logistix_db');
console.log('  Password:', process.env.DB_PASSWORD ? '***' : '(vazio)');
console.log('');

async function checkMySQL() {
    console.log('🔍 Verificando conexão com MySQL...\n');

    const config = {
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'logistix_db',
        connectTimeout: 10000
    };

    let connection;

    try {
        // Teste 1: Conectar ao MySQL (sem especificar database)
        console.log('📡 Teste 1: Tentando conectar ao servidor MySQL...');
        const testConfig = { ...config };
        delete testConfig.database;
        
        connection = await mysql.createConnection(testConfig);
        console.log('✅ Conectado ao servidor MySQL com sucesso!\n');

        // Teste 2: Verificar versão do MySQL
        console.log('🔍 Teste 2: Verificando versão do MySQL...');
        const [version] = await connection.query('SELECT VERSION() as version');
        console.log('✅ MySQL versão:', version[0].version, '\n');

        // Teste 3: Listar databases
        console.log('🔍 Teste 3: Listando databases disponíveis...');
        const [databases] = await connection.query('SHOW DATABASES');
        console.log('✅ Databases encontrados:');
        databases.forEach(db => console.log('   -', db.Database));
        console.log('');

        // Teste 4: Verificar se o database especificado existe
        console.log('🔍 Teste 4: Verificando database:', config.database);
        const dbExists = databases.some(db => db.Database === config.database);
        
        if (dbExists) {
            console.log('✅ Database encontrado!\n');
            
            // Teste 5: Conectar ao database específico
            console.log('🔍 Teste 5: Conectando ao database...');
            await connection.changeUser({ database: config.database });
            console.log('✅ Conectado ao database com sucesso!\n');

            // Teste 6: Listar tabelas
            console.log('🔍 Teste 6: Listando tabelas...');
            const [tables] = await connection.query('SHOW TABLES');
            
            if (tables.length === 0) {
                console.log('⚠️  Database vazio (sem tabelas)\n');
            } else {
                console.log('✅ Tabelas encontradas:');
                tables.forEach(table => {
                    const tableName = Object.values(table)[0];
                    console.log('   -', tableName);
                });
                console.log('');

                // Teste 7: Verificar tabela de notificações
                const notifTableExists = tables.some(t => Object.values(t)[0] === 'notificacoes');
                if (notifTableExists) {
                    console.log('🔍 Teste 7: Verificando estrutura da tabela notificacoes...');
                    const [columns] = await connection.query('DESCRIBE notificacoes');
                    console.log('✅ Estrutura da tabela notificacoes:');
                    columns.forEach(col => {
                        console.log(`   - ${col.Field}: ${col.Type} ${col.Null === 'NO' ? '(obrigatório)' : ''}`);
                    });
                    console.log('');

                    // Teste 8: Contar registros
                    const [count] = await connection.query('SELECT COUNT(*) as total FROM notificacoes');
                    console.log('📊 Total de notificações:', count[0].total, '\n');
                } else {
                    console.log('⚠️  Tabela "notificacoes" não encontrada\n');
                }
            }
        } else {
            console.log('❌ Database não encontrado!\n');
            console.log('💡 Sugestão: Crie o database executando:');
            console.log(`   CREATE DATABASE ${config.database};\n`);
        }

        // Teste final: Pool de conexões
        console.log('🔍 Teste final: Testando pool de conexões...');
        const pool = mysql.createPool({
            ...config,
            waitForConnections: true,
            connectionLimit: 10,
            queueLimit: 0,
            enableKeepAlive: true,
            keepAliveInitialDelay: 10000
        });

        const poolConnection = await pool.getConnection();
        await poolConnection.query('SELECT 1');
        poolConnection.release();
        await pool.end();
        console.log('✅ Pool de conexões funcionando!\n');

        console.log('========================================');
        console.log('  ✅ TODOS OS TESTES PASSARAM!');
        console.log('========================================\n');
        console.log('🎉 MySQL está configurado corretamente!');
        console.log('💡 Se ainda houver erros, verifique:');
        console.log('   1. Firewall do Windows não está bloqueando');
        console.log('   2. MySQL está rodando: services.msc → MySQL');
        console.log('   3. Reinicie o servidor Node.js\n');

    } catch (err) {
        console.log('========================================');
        console.log('  ❌ ERRO DETECTADO!');
        console.log('========================================\n');
        console.error('Tipo de erro:', err.code || 'UNKNOWN');
        console.error('Mensagem:', err.message);
        console.log('');

        // Diagnóstico específico por tipo de erro
        if (err.code === 'ECONNREFUSED') {
            console.log('💡 Solução: MySQL não está rodando!');
            console.log('   1. Abra: services.msc');
            console.log('   2. Procure por "MySQL" ou "MySQL80"');
            console.log('   3. Clique com botão direito → Iniciar');
            console.log('   Ou execute: net start MySQL80\n');
        } else if (err.code === 'ER_ACCESS_DENIED_ERROR') {
            console.log('💡 Solução: Credenciais incorretas!');
            console.log('   1. Verifique o arquivo .env');
            console.log('   2. Confirme usuário e senha do MySQL');
            console.log('   3. Teste no MySQL Workbench primeiro\n');
        } else if (err.code === 'ENOTFOUND') {
            console.log('💡 Solução: Host não encontrado!');
            console.log('   1. Verifique DB_HOST no .env');
            console.log('   2. Use "localhost" ou "127.0.0.1"');
            console.log('   3. Verifique conexão de rede\n');
        } else if (err.code === 'ECONNRESET') {
            console.log('💡 Solução: Conexão foi resetada!');
            console.log('   1. MySQL pode estar sobrecarregado');
            console.log('   2. Aumente max_connections no MySQL');
            console.log('   3. Verifique logs do MySQL');
            console.log('   4. Reinicie o serviço MySQL\n');
        } else {
            console.log('💡 Solução genérica:');
            console.log('   1. Verifique se MySQL está instalado');
            console.log('   2. Verifique o arquivo .env');
            console.log('   3. Teste conexão manual com MySQL Workbench');
            console.log('   4. Verifique logs do MySQL\n');
        }

    } finally {
        if (connection) {
            await connection.end();
        }
    }
}

checkMySQL().catch(err => {
    console.error('Erro fatal:', err);
    process.exit(1);
});
