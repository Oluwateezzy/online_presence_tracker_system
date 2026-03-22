import './style.css'
import { io } from 'socket.io-client';

let socket;
const userIdInput = document.getElementById('userId');
const targetIdInput = document.getElementById('targetId');
const connectBtn = document.getElementById('connectBtn');
const watchBtn = document.getElementById('watchBtn');
const connectionStatus = document.getElementById('connectionStatus');
const eventFeed = document.getElementById('eventFeed');
const timestampEl = document.getElementById('timestamp');

setInterval(() => {
    timestampEl.innerText = `UTC_ORBITAL_TIME: ${new Date().toISOString()}`;
}, 1000);

function addLog(message, type = 'system') {
    const item = document.createElement('div');
    item.className = `event-item ${type}`;
    const time = new Date().toLocaleTimeString();
    item.innerText = `[${time}] ${message}`;
    eventFeed.prepend(item);
    
    if (eventFeed.children.length > 50) {
        eventFeed.removeChild(eventFeed.lastChild);
    }
}

connectBtn.addEventListener('click', () => {
    const userId = userIdInput.value.trim();
    if (!userId) return;

    if (socket) socket.disconnect();

    addLog(`Initiating Phase 2 Uplink for: ${userId}...`);
    
    socket = io('http://localhost:3000', {
        query: { userId }
    });

    socket.on('connect', () => {
        connectionStatus.innerText = 'LINK ESTABLISHED';
        connectionStatus.className = 'status-indicator online';
        addLog('Uplink active. Surveillance active.', 'online');
        watchBtn.disabled = false;
        connectBtn.innerText = 'RE-SYNC LINK';
    });

    socket.on('disconnect', () => {
        connectionStatus.innerText = 'LINK SEVERED';
        connectionStatus.className = 'status-indicator offline';
        addLog('Signal lost.', 'system');
        watchBtn.disabled = true;
    });

    socket.on(`notify:${userId}`, (data) => {
        if (data.event === 'TARGET_ONLINE') {
            addLog(`🚨 PRIORITY ALERT: Target ${data.userId} detected!`, 'alert');
        }
    });

    socket.on('user_online', (data) => {
        addLog(`Peripheral Detection: ${data.userId} active.`);
    });
});

watchBtn.addEventListener('click', () => {
    const targetId = targetIdInput.value.trim();
    if (!targetId) return;

    addLog(`Acquiring signal for ${targetId}...`);
    socket.emit('watch', { targetId });
});
