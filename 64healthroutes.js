
"use strict";

const express = require("express");
const router = express.Router();

const healthService = require("../services/healthService");

// 1. General health check
router.get("/", async (req, res) => {
    try {
        const health = await healthService.getHealth();

        res.status(200).json(health);

    } catch (error) {
        res.status(500).json({
            status: "error",
            message: error.message
        });
    }
});

// 2. Liveness check
router.get("/live", async (req, res) => {
    res.status(200).json({
        status: "alive",
        timestamp: new Date().toISOString()
    });
});

// 3. Readiness check
router.get("/ready", async (req, res) => {
    try {
        const ready = await healthService.checkReadiness();

        res.status(ready ? 200 : 503).json({
            status: ready ? "ready" : "not ready"
        });

    } catch (error) {
        res.status(503).json({
            status: "not ready",
            error: error.message
        });
    }
});

// 4. Server uptime
router.get("/uptime", async (req, res) => {
    res.json({
        uptime: process.uptime(),
        unit: "seconds"
    });
});

// 5. Memory usage
router.get("/memory", async (req, res) => {
    res.json(healthService.getMemory());
});

// 6. CPU information
router.get("/cpu", async (req, res) => {
    res.json(healthService.getCPU());
});

// 7. System information
router.get("/system", async (req, res) => {
    res.json(healthService.getSystem());
});

module.exports = router;
