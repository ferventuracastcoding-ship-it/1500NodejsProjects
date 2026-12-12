const express = require("express");

const cors = require("cors");

require("dotenv").config();

const paymentRoutes =
    require("./routes/paymentRoutes");

const webhookRoutes =
    require("./routes/webhookRoutes");

const app = express();

// CORS
app.use(cors());

// Stripe webhook must receive raw body
app.use(
    "/api/webhooks/stripe",
    webhookRoutes
);

// JSON middleware
app.use(express.json());

// Home route
app.get("/", (req, res) => {

    res.json({

        application: "Stripe Payment Server",

        status: "Running",

        version: "1.0.0",

        endpoints: [
            "/api/payments/products",
            "/api/payments/create-checkout",
            "/api/payments",
            "/api/payments/:sessionId",
            "/api/payments/refund",
            "/api/webhooks/stripe"
        ]

    });

});

// Payment routes
app.use(
    "/api/payments",
    paymentRoutes
);

// 404 handler
app.use((req, res) => {

    res.status(404).json({
        error: "Route not found"
    });

});

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {

    console.log(
        `Stripe server running on port ${PORT}`
    );

});
