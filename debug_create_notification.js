
const USER_ID = 'driver1';

console.log(`Creating test notification for user: ${USER_ID}...`);

fetch('http://localhost:3001/api/notifications', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
        userId: USER_ID,
        title: 'Teste de Notificação',
        message: 'Esta é uma notificação de teste criada via script.',
        timestamp: new Date().toISOString()
    })
})
    .then(async res => {
        console.log('Status:', res.status);
        if (!res.ok) {
            console.log('Error:', await res.text());
        } else {
            console.log('Notification created successfully.');
            // Verify it exists
            const checkRes = await fetch(`http://localhost:3001/api/notifications?userId=${USER_ID}`);
            const notifications = await checkRes.json();
            console.log('Current Notifications:', notifications.length);
            console.log('Latest:', notifications[0]);
        }
    })
    .catch(err => console.error('Request failed:', err));
