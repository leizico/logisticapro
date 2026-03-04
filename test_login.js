// Test backend connection and login
async function testLogin() {
    const credentials = {
        id: 'admin',
        password: '123456',
        role: 'MANAGER'
    };

    try {
        console.log('🔍 Testando login...');
        const response = await fetch('http://localhost:3001/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(credentials)
        });

        console.log('Status:', response.status);

        if (response.ok) {
            const data = await response.json();
            console.log('✅ Login bem-sucedido!');
            console.log('Usuário:', data.user);
            console.log('Token:', data.token.substring(0, 20) + '...');
        } else {
            const error = await response.text();
            console.log('❌ Erro no login:', error);
        }
    } catch (error) {
        console.error('❌ Erro de conexão:', error.message);
        console.log('⚠️  Verifique se o backend está rodando na porta 3001');
    }
}

testLogin();
