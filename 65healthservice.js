
"use strict";

const os = require("os");

// 1. General health status
async function getHealth() {

    return {
        status: "healthy",
        service: "Node.js Health API",
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        memory: getMemory(),
        cpu: getCPU()
    };
}

// 2. Readiness check
async function checkReadiness() {

    // Simulated database availability
    const databaseAvailable = true;

    return databaseAvailable;
}

// 3. Memory monitoring
function getMemory() {

    const memory = process.memoryUsage();

    return {
        rss: memory.rss,
        heapTotal: memory.heapTotal,
        heapUsed: memory.heapUsed,
        external: memory.external,
        arrayBuffers: memory.arrayBuffers
    };
}

// 4. CPU monitoring
function getCPU() {

    const cpus = os.cpus();

    return {
        processor: cpus[0].model,
        cores: cpus.length,
        architecture: os.arch(),
        platform: os.platform()
    };
}

// 5. Operating system information
function getSystem() {

    return {
        hostname: os.hostname(),
        operatingSystem: os.type(),
        release: os.release(),
        totalMemory: os.totalmem(),
        freeMemory: os.freemem(),
        uptime: os.uptime()
    };
}

module.exports = {
    getHealth,
    checkReadiness,
    getMemory,
    getCPU,
    getSystem
};
