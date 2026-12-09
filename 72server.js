"use strict";

const express = require("express");
const queueRoutes = require("./routes/queueRoutes");
const app = express();
const PORT = 3000;

app.use(express.json());

// Home page
app.get("/", (req, res) => {

    res.json({
        application: "Promise Queue Manager",
        version: "1.0.0",
        endpoints: [
            "POST /api/queue/start",
            "POST /api/queue/add",
            "POST /api/queue/failure",
            "GET /api/queue/stats",
            "GET /api/queue/waiting"
        ]
    });
});

// Queue API
app.use("/api/queue", queueRoutes);

// Start server
app.listen(PORT, () => {

    console.log("==============================");
    console.log("PROMISE QUEUE MANAGER");
    console.log("==============================");

    console.log(`Server: http://localhost:${PORT}`);

    console.log("Status: ONLINE");
});
