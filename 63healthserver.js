"use strict";

const express = require("express");
const os = require("os");

const healthRoutes = require("./routes/health");

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());

// Main API route
app.use("/api/health", healthRoutes);

// Home route
app.get("/", (req, res) => {
    res.json({
        message: "Node.js Health Monitoring API",
        version: "1.0.0",
        endpoints: [
            "/api/health",
            "/api/health/live",
            "/api/health/ready",
            "/api/health/uptime",
            "/api/health/memory",
            "/api/health/cpu",
            "/api/health/system"
        ]
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        status: "error",
        message: "Route not found"
    });
});

// Start server
app.listen(PORT, () => {
    console.log("--------------------------------");
    console.log("NODE HEALTH API STARTED");
    console.log("--------------------------------");
    console.log(`Server: http://localhost:${PORT}`);
    console.log("Status: ONLINE");
});
