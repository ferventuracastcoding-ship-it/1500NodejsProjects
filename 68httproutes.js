"use strict";

const express = require("express");
const router = express.Router();

const greeting = require("../services/greetingService");

// GET /api/greeting?name=Fernando
router.get("/", async (req, res) => {

    try {

        const name = req.query.name || "Guest";

        const result =
            await greeting.generateGreeting(name);

        res.json(result);

    } catch (error) {

        res.status(500).json({
            error: error.message
        });
    }
});

// Random greeting
router.get("/random", async (req, res) => {

    const name = req.query.name || "Guest";

    const result =
        await greeting.randomGreeting(name);

    res.json({
        greeting: result
    });
});

// Generate multiple greetings
router.get("/multiple", async (req, res) => {

    const name = req.query.name || "Guest";

    const results =
        await greeting.multipleGreetings(name);

    res.json({
        total: results.length,
        greetings: results
    });
});

// Time-based greeting
router.get("/time", async (req, res) => {

    const name = req.query.name || "Guest";

    const result =
        await greeting.timeGreeting(name);

    res.json({
        greeting: result
    });
});

// Spanish
router.get("/spanish", async (req, res) => {

    const name = req.query.name || "Guest";

    const result =
        await greeting.spanishGreeting(name);

    res.json({
        greeting: result
    });
});

// French
router.get("/french", async (req, res) => {

    const name = req.query.name || "Guest";

    const result =
        await greeting.frenchGreeting(name);

    res.json({
        greeting: result
    });
});

module.exports = router;
