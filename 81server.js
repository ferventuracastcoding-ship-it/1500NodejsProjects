require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const path = require("path");

const connectDatabase = require("./config/database");

const Plan = require("./models/Plan");

const app = express();

app.use(helmet());

app.use(express.json({
    limit: "10kb"
}));

// Limit repeated authentication attempts
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: "draft-8",
    legacyHeaders: false
});

// API routes
app.use("/api/auth", authLimiter, require("./routes/authRoutes"));

app.use(
    "/api/subscriptions",
    require("./routes/subscriptionRoutes")
);

// Optional static frontend directory
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/health", (req, res) => {
    res.json({
        status: "online",
        service: "Subscription Billing API",
        database: mongoose.connection.readyState === 1
            ? "connected"
            : "disconnected"
    });
});

// Unknown route
app.use((req, res) => {
    res.status(404).json({
        message: "Route not found"
    });
});

// Error handler
app.use((error, req, res, next) => {
    console.error(error);

    res.status(500).json({
        message: "Internal server error"
    });
});

// Create sample plans if they do not exist
async function seedPlans() {
    const plans = [
        {
            name: "Starter",
            description: "Basic access for individual customers",
            price: 9.99,
            interval: "month",
            features: [
                "Basic dashboard",
                "Standard support",
                "Monthly reports"
            ]
        },
        {
            name: "Professional",
            description: "Advanced features for growing businesses",
            price: 29.99,
            interval: "month",
            features: [
                "Everything in Starter",
                "Advanced analytics",
                "Priority support",
                "Unlimited projects"
            ]
        },
        {
            name: "Enterprise",
            description: "Annual subscription for larger organizations",
            price: 299.99,
            interval: "year",
            features: [
                "Everything in Professional",
                "Enterprise dashboard",
                "Dedicated support",
                "Team management"
            ]
        }
    ];

    for (const plan of plans) {
        await Plan.updateOne(
            { name: plan.name },
            { $setOnInsert: plan },
            { upsert: true }
        );
    }

    console.log("Subscription plans initialized");
}

async function startServer() {
    await connectDatabase();
    await seedPlans();

    const PORT = process.env.PORT || 3000;

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
        console.log(`API: http://localhost:${PORT}/api`);
    });
}

startServer();
