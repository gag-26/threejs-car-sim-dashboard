// server/server.js
const WebSocket = require('ws');

const PORT = 8080;
const wss = new WebSocket.Server({ port: PORT });

console.log(`🚗 Car simulation WebSocket server running on ws://localhost:${PORT}`);

// Simple car state
let angle = 0; // radians
const radius = 20; // units
const speed = 10; // units per second
const updateIntervalMs = 50; // 20 updates per second

function broadcast(data) {
  const message = JSON.stringify(data);
  wss.clients.forEach((client) => {
    if (client.readyState === client.OPEN) {
      client.send(message);
    }
  });
}

setInterval(() => {
  const dt = updateIntervalMs / 1000; // seconds

  // Advance along a circle
  angle += (speed * dt) / radius;

  const x = radius * Math.cos(angle);
  const z = radius * Math.sin(angle);
  const y = 0.5; // a little above ground

  const heading = -angle + Math.PI / 2; // roughly tangent to the circle

  const data = {
    type: 'car_state',
    timestamp: Date.now(),
    position: { x, y, z },
    rotation: { x: 0, y: heading, z: 0 },
    speed, // constant for now
    radius,
    angle
  };

  broadcast(data);
}, updateIntervalMs);

wss.on('connection', (ws) => {
  console.log('New client connected');

  ws.on('message', (message) => {
    // In future you can handle control messages here (throttle, steering, etc.)
    console.log('Received from client:', message.toString());
  });

  ws.on('close', () => {
    console.log('Client disconnected');
  });
});
