// Import Express for the web server.
const express = require("express");

// Import Node's HTTP module.
const http = require("http");

// Import WebSocket support.
const WebSocket = require("ws");

// Import path for handling file paths.
const path = require("path");

// Create the Express application.
const app = express();

// Create an HTTP server using Express.
const server = http.createServer(app);

// Create a WebSocket server.
const wss = new WebSocket.Server({ server });

// Choose the server port.
const PORT = 3000;

// Serve the public directory.
app.use(express.static(path.join(__dirname, "public")));

// Store fictional radar targets.
const targets = [
  {
    id: "AIR-001",
    name: "Sky Scout",
    type: "Aircraft",
    bearing: 42,
    distance: 18,
    altitude: 12000,
    speed: 420
  },
  {
    id: "DRONE-007",
    name: "Ocean Drone",
    type: "Drone",
    bearing: 135,
    distance: 8,
    altitude: 4500,
    speed: 180
  },
  {
    id: "AIR-014",
    name: "Cargo Aircraft",
    type: "Aircraft",
    bearing: 225,
    distance: 31,
    altitude: 28000,
    speed: 510
  },
  {
    id: "DRONE-021",
    name: "Survey Drone",
    type: "Drone",
    bearing: 310,
    distance: 14,
    altitude: 7000,
    speed: 240
  }
];

// Return the current radar data.
function getRadarData() {

  // Update each target slightly.
  targets.forEach(target => {

    // Move the target's bearing.
    target.bearing += Math.random() * 2 - 1;

    // Keep bearing between 0 and 360 degrees.
    if (target.bearing < 0) {
      target.bearing += 360;
    }

    if (target.bearing >= 360) {
      target.bearing -= 360;
    }

    // Randomly change distance.
    target.distance += Math.random() * 0.2 - 0.1;

    // Prevent negative distance.
    if (target.distance < 1) {
      target.distance = 1;
    }
  });

  // Return radar information.
  return {
    timestamp: new Date().toISOString(),
    heading: Math.floor(Math.random() * 360),
    seaState: Math.floor(Math.random() * 6),
    targets
  };
}

// Handle WebSocket connections.
wss.on("connection", socket => {

  // Send radar data every second.
  const interval = setInterval(() => {

    // Create radar packet.
    const radarPacket = getRadarData();

    // Send JSON data to the browser.
    socket.send(JSON.stringify(radarPacket));

  }, 1000);

  // Stop the interval when the client disconnects.
  socket.on("close", () => {
    clearInterval(interval);
  });
});

// Start the Node.js server.
server.listen(PORT, () => {

  // Display the server address.
  console.log(`Ocean Radar running at http://localhost:${PORT}`);
});
