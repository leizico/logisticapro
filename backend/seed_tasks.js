const { pool } = require('./db');

const TASKS = [
    {
        nfeKey: '35231234567890123456550010000055011000055010', nfeNumber: '5501', customerName: 'Supermercado Central', type: 'DELIVERY', status: 'PENDENTE', priority: 'ALTA', driverId: 'driver1',
        address: { street: 'Av. Paulista', number: '1000', city: 'São Paulo', state: 'SP', zip: '01310-100', lat: -23.561684, lng: -46.655981, neighborhood: 'Bela Vista' },
        items: [
            { description: 'Caixa de Leite', quantity: 10, weight: 12, status: 'PENDENTE', priority: 'ALTA', totalPrice: 150.00 },
            { description: 'Arroz 5kg', quantity: 5, weight: 25, status: 'PENDENTE', priority: 'ALTA', totalPrice: 100.00 }
        ], scheduledTime: new Date().toISOString(), totalValue: 250.00, loadNumber: '100', expeditionStatus: 'PENDENTE'
    },
    {
        nfeKey: '35231234567890123456550010000055021000055020', nfeNumber: '5502', customerName: 'Padaria do João', type: 'DELIVERY', status: 'PENDENTE', priority: 'NORMAL', driverId: 'driver1',
        address: { street: 'Rua Augusta', number: '500', city: 'São Paulo', state: 'SP', zip: '01305-000', lat: -23.553180, lng: -46.653450, neighborhood: 'Consolação' },
        items: [
            { description: 'Farinha de Trigo', quantity: 2, weight: 10, status: 'PENDENTE', priority: 'NORMAL', totalPrice: 50.00 }
        ], scheduledTime: new Date().toISOString(), totalValue: 50.00, loadNumber: '100', expeditionStatus: 'PENDENTE'
    },
    {
        nfeKey: '35231234567890123456550010000055031000055030', nfeNumber: '5503', customerName: 'Restaurante Fogão', type: 'DELIVERY', status: 'PENDENTE', priority: 'ALTA', driverId: 'driver2',
        address: { street: 'Av. Brigadeiro Faria Lima', number: '2000', city: 'São Paulo', state: 'SP', zip: '01452-001', lat: -23.570450, lng: -46.687500, neighborhood: 'Jardim Paulistano' },
        items: [
            { description: 'Óleo de Soja', quantity: 20, weight: 18, status: 'PENDENTE', priority: 'ALTA', totalPrice: 200.00 }
        ], scheduledTime: new Date().toISOString(), totalValue: 200.00, loadNumber: '200', expeditionStatus: 'PENDENTE'
    },
    // Add a completed task for stats
    {
        nfeKey: '35231234567890123456550010000055041000055040', nfeNumber: '5504', customerName: 'Mercado Express', type: 'DELIVERY', status: 'CONCLUIDO', priority: 'NORMAL', driverId: 'driver1',
        address: { street: 'Rua da Consolação', number: '1500', city: 'São Paulo', state: 'SP', zip: '01301-100', lat: -23.555, lng: -46.66, neighborhood: 'Consolação' },
        items: [
            { description: 'Bebidas Diversas', quantity: 50, weight: 60, status: 'ENTREGUE', priority: 'NORMAL', totalPrice: 500.00 }
        ], scheduledTime: new Date(Date.now() - 86400000).toISOString(), totalValue: 500.00, loadNumber: '100', expeditionStatus: 'EXPEDIDO'
    }
];

async function seedTasks() {
    console.log('Seeding tasks to verify reports...');
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        // Optional: Clear tasks to avoid duplicates if running multiple times (or check existence)
        // await connection.query('DELETE FROM tarefas'); 

        for (const t of TASKS) {
            const [res] = await connection.query(
                `INSERT INTO tarefas (chave_nfe, numero_nfe, tipo, status, nome_cliente, rua, numero, cidade, estado, cep, lat, lng, agendado_para, prioridade, motorista_id, valor_total, bairro, numero_carga, status_expedicao)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    t.nfeKey, t.nfeNumber, t.type, t.status, t.customerName,
                    t.address.street, t.address.number, t.address.city, t.address.state, t.address.zip, t.address.lat, t.address.lng,
                    new Date(t.scheduledTime), t.priority, t.driverId, t.totalValue, t.address.neighborhood, t.loadNumber, t.expeditionStatus
                ]
            );
            const taskId = res.insertId;

            for (const item of t.items) {
                await connection.query(
                    `INSERT INTO itens_tarefa (tarefa_id, descricao, quantidade, peso, prioridade, status, preco_unitario, valor_total)
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                    [taskId, item.description, item.quantity, item.weight, item.priority, item.status, 0, item.totalPrice]
                );
            }
        }

        await connection.commit();
        console.log('Tasks seeded successfully! Reports should now show data.');
    } catch (err) {
        await connection.rollback();
        console.error('Seed error:', err);
    } finally {
        connection.release();
        process.exit();
    }
}

seedTasks();
