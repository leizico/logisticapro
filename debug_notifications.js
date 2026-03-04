const USER_ID = 'driver1';
const url = `http://localhost:3001/api/notifications?userId=${USER_ID}`;

console.log(`Testing Notification API for user: ${USER_ID}...`);

fetch(url)
    .then(async res => {
        console.log('Status:', res.status);
        const data = await res.json();
        try {
            console.log('Notifications Count:', Array.isArray(data) ? data.length : 'Not an array');
            console.log('First Notification:', (Array.isArray(data) && data.length > 0) ? JSON.stringify(data[0], null, 2) : 'None');
        } catch (e) {
            console.log('Error processing data:', e.message);
            console.log('Raw Data:', data);
        }
    })
    .catch(err => console.error('Request failed:', err));

