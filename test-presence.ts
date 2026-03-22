import { io } from 'socket.io-client';

const BACKEND_URL = 'http://localhost:3000';

async function runDemo() {
  console.log('🕵️ Starting Presence Tracker Demo...');

  // 1. Setup the Spy
  const spySocket = io(BACKEND_URL, { query: { userId: 'spy_agent_007' } });
  
  spySocket.on('connect', () => {
    console.log('✅ Spy Connected');
    // Watch Target 123
    spySocket.emit('watch', { targetId: 'target_phone_123' });
  });

  spySocket.on('watch_success', (data) => {
    console.log(`📡 Spy is now watching: ${data.targetId}`);
  });

  // This is the "Ping Notification"
  spySocket.on(`notify:spy_agent_007`, (data) => {
    console.log('🚨 ALERT: Target detected!');
    console.log(JSON.stringify(data, null, 2));
  });

  // 2. Setup the Target (simulating phone turning on)
  setTimeout(() => {
    console.log('\n📱 Target phone is turning on...');
    const targetSocket = io(BACKEND_URL, { query: { userId: 'target_phone_123' } });

    targetSocket.on('connect', () => {
      console.log('📶 Target connected to network (Presence Registered)');
    });
  }, 2000);

  // Keep alive for a bit to see the result
  setTimeout(() => {
    console.log('\n🏁 Demo finished. Closing connections.');
    spySocket.disconnect();
    process.exit(0);
  }, 5000);
}

runDemo().catch(console.error);
