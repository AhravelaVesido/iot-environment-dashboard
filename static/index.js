// Live clock - updates every second
function updateClock() {
    const now = new Date();
    document.getElementById('clock').textContent = now.toLocaleTimeString();
}
updateClock();
setInterval(updateClock, 1000);

// Toggle device on/off (manual control only for Exhaust Fan and Alarm)
function toggleDevice(btn) {
    if (btn.classList.contains('on')) {
        btn.classList.remove('on');
        btn.classList.add('off');
    } else {
        btn.classList.remove('off');
        btn.classList.add('on');
    }
}

// Convert ISO timestamp to human-readable time ago string
function timeAgo(isoString) {
    const seconds = Math.floor((Date.now() - new Date(isoString)) / 1000);
    if (seconds < 60) return `${seconds}s ago`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    return `${hours}h ago`;
}

// Fetch sensor data from Flask and update dashboard
function updateDashboard() {
    fetch('/sensor-data')
        .then(response => response.json())
        .then(data => {

            // Temperature - update value, slider position, and status badge
            document.getElementById('temp-val').innerHTML = data.temperature + ' <span class="unit">°C</span>';
            document.getElementById('temp-slider').value = data.temperature;
            const tempStatus = document.getElementById('temp-status');
            if (data.temperature >= 35) {
                tempStatus.textContent = 'High';
                tempStatus.className = 'status-badge warn';
            } else if (data.temperature <= 15) {
                tempStatus.textContent = 'Low';
                tempStatus.className = 'status-badge warn';
            } else {
                tempStatus.textContent = 'Normal';
                tempStatus.className = 'status-badge normal';
            }

            // Humidity - update value, slider position, and status badge
            document.getElementById('hum-val').innerHTML = data.humidity + ' <span class="unit">%</span>';
            document.getElementById('hum-slider').value = data.humidity;
            const humStatus = document.getElementById('hum-status');
            if (data.humidity > 80 || data.humidity < 30) {
                humStatus.textContent = 'Warning';
                humStatus.className = 'status-badge warn';
            } else {
                humStatus.textContent = 'Normal';
                humStatus.className = 'status-badge normal';
            }

            // Light - update value, slider position, and status badge
            document.getElementById('light-val').innerHTML = data.light + ' <span class="unit">lux</span>';
            document.getElementById('light-slider').value = data.light;
            const lightStatus = document.getElementById('light-status');
            if (data.light > 900) {
                lightStatus.textContent = 'Bright';
                lightStatus.className = 'status-badge warn';
            } else if (data.light < 450) {
                lightStatus.textContent = 'Dark';
                lightStatus.className = 'status-badge warn';
            } else {
                lightStatus.textContent = 'Normal';
                lightStatus.className = 'status-badge normal';
            }

            // Stats
            document.getElementById('stats-temp-max').textContent = data.stats.temp_max + '°';
            document.getElementById('stats-avg-hum').textContent = data.stats.avg_humidity + '%';
            document.getElementById('stats-uptime').textContent = data.stats.uptime;

            // Controls - update status text
            document.getElementById('fan-status').textContent = data.controls.cooling_fan;
            document.getElementById('led-status').textContent = data.controls.led_lights;
            document.getElementById('exhaust-status').textContent = data.controls.exhaust_fan;
            document.getElementById('alarm-status').textContent = data.controls.alarm;

            // Sync toggle buttons visually based on control state
            const deviceCards = document.querySelectorAll('.device-card');
            const controlValues = [
                data.controls.cooling_fan,
                data.controls.led_lights,
                data.controls.exhaust_fan,
                data.controls.alarm
            ];
            deviceCards.forEach((card, i) => {
                const btn = card.querySelector('.toggle');
                if (controlValues[i] === 'ON') {
                    btn.classList.remove('off');
                    btn.classList.add('on');
                } else {
                    btn.classList.remove('on');
                    btn.classList.add('off');
                }
            });

            // Activity log - render entries with real timestamps
            const log = document.getElementById('activity-log');
            log.innerHTML = '';
            data.activity_log.forEach(entry => {
                const isWarn = /alarm|warning|triggered|spike/i.test(entry.message);
                const tr = document.createElement('tr');
                tr.className = 'log-row';
                tr.innerHTML = `
                    <td><span class="log-dot ${isWarn ? 'warn' : 'ok'}"></span></td>
                    <td class="log-event">${entry.message}</td>
                    <td class="log-time">${timeAgo(entry.time)}</td>
                `;
                log.appendChild(tr);
            });
        })
        .catch(error => console.error('Error fetching sensor data:', error));
}

// Fetch and update dashboard every 5 seconds
setInterval(updateDashboard, 5000);
updateDashboard();