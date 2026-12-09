"use strict";

const express = require("express");
const greetingRoutes = require("./routes/greeting");

const app = express();
const PORT = 3000;

app.use(express.json());

// Greeting API routes
app.use("/api/greeting", greetingRoutes);

// Home route
app.get("/", (req, res) => {
    res.json({
        message: "Welcome to Async Greeting Generator",
        endpoints: [
            "/api/greeting",
            "/api/greeting/random",
            "/api/greeting/multiple",
            "/api/greeting/time",
            "/api/greeting/spanish",
            "/api/greeting/french"
        ]
    });
});

app.listen(PORT, () => {
    console.log("ASYNC GREETING GENERATOR");
    console.log(`Server running: http://localhost:${PORT}`);
});
