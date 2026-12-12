const express = require("express");
const app = express();
const rocketRoutes = require("./routes/rocketRoutes");

// Middleware
app.use(express.json());

// Home route
app.get("/", (req, res) => {

    res.json({

        message: "Rocket Management API",

        endpoints: [
            "POST /api/rockets",
            "GET /api/rockets",
            "GET /api/rockets/:id",
            "PUT /api/rockets/:id",
            "DELETE /api/rockets/:id"
        ]

    });

});

// Register routes
app.use("/api/rockets", rocketRoutes);

// Start server
const PORT = 3000;

app.listen(PORT, () => {

    console.log(
        `Rocket API running at http://localhost:${PORT}`
    );

});
