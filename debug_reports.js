const url = 'http://localhost:3001/api/reports?startDate=2020-01-01&endDate=2030-12-31&driverId=all';

console.log('Testing Reports API...');

fetch(url)
    .then(async res => {
        console.log('Status:', res.status);
        const data = await res.json();
        try {
            console.log('Metrics Total:', data.metrics?.total);
            console.log('Drivers Count:', data.drivers ? data.drivers.length : 'Missing');
            if (data.drivers && data.drivers.length > 0) {
                console.log('First Driver:', JSON.stringify(data.drivers[0], null, 2));
            } else {
                console.log('Full JSON (truncated):', JSON.stringify(data).substring(0, 500));
            }
        } catch (e) {
            console.log('Error parsing response:', e.message);
            console.log('Raw Data:', data);
        }
    })
    .catch(err => console.error('Request failed:', err));

