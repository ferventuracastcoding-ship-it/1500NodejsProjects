const express = require("express");
const fs = require("fs/promises");
const path = require("path");

const app = express();
const PORT = 3000;

const DB_PATH = path.join(
    __dirname,
    "data",
    "rockets.json"
);

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// Read database
async function readRockets() {
    const data = await fs.readFile(DB_PATH, "utf8");
    return JSON.parse(data);
}

// Write database
async function saveRockets(rockets) {
    await fs.writeFile(
        DB_PATH,
        JSON.stringify(rockets, null, 2)
    );
}

// Validate rocket information
function validateRocket(body) {
    const { name, destination, fuel, status } = body;

    if (
        typeof name !== "string" ||
        !name.trim() ||
        typeof destination !== "string" ||
        !destination.trim()
    ) {
        return "Rocket name and destination are required.";
    }

    if (
        fuel !== undefined &&
        (!Number.isFinite(fuel) || fuel < 0 || fuel > 100)
    ) {
        return "Fuel must be between 0 and 100.";
    }

    const validStatuses = ["Ready", "Active", "Maintenance"];

    if (
        status !== undefined &&
        !validStatuses.includes(status)
    ) {
        return "Invalid rocket status.";
    }

    return null;
}

// ====================================
// CREATE ROCKET
// POST /api/rockets
// ====================================

app.post("/api/rockets", async (req, res, next) => {
    try {
        const error = validateRocket(req.body);

        if (error) {
            return res.status(400).json({ error });
        }

        const rockets = await readRockets();

        const newRocket = {
            id: Date.now(),
            name: req.body.name.trim(),
            destination: req.body.destination.trim(),
            fuel: req.body.fuel ?? 100,
            status: req.body.status ?? "Ready"
        };

        rockets.push(newRocket);

        await saveRockets(rockets);

        res.status(201).json({
            message: "Rocket created successfully.",
            rocket: newRocket
        });

    } catch (error) {
        next(error);
    }
});

// ====================================
// READ ALL ROCKETS
// GET /api/rockets
// ====================================

app.get("/api/rockets", async (req, res, next) => {
    try {
        const rockets = await readRockets();

        res.json({
            count: rockets.length,
            rockets
        });

    } catch (error) {
        next(error);
    }
});

// ====================================
// READ ONE ROCKET
// GET /api/rockets/:id
// ====================================

app.get("/api/rockets/:id", async (req, res, next) => {
    try {
        const rockets = await readRockets();

        const rocket = rockets.find(
            item => item.id === Number(req.params.id)
        );

        if (!rocket) {
            return res.status(404).json({
                error: "Rocket not found."
            });
        }

        res.json(rocket);

    } catch (error) {
        next(error);
    }
});

// ====================================
// UPDATE ROCKET
// PUT /api/rockets/:id
// ====================================

app.put("/api/rockets/:id", async (req, res, next) => {
    try {
        const rockets = await readRockets();

        const index = rockets.findIndex(
            item => item.id === Number(req.params.id)
        );

        if (index === -1) {
            return res.status(404).json({
                error: "Rocket not found."
            });
        }

        const error = validateRocket(req.body);

        if (error) {
            return res.status(400).json({ error });
        }

        const updatedRocket = {
            ...rockets[index],
            name: req.body.name.trim(),
            destination: req.body.destination.trim(),
            fuel: req.body.fuel ?? rockets[index].fuel,
            status: req.body.status ?? rockets[index].status
        };

        rockets[index] = updatedRocket;

        await saveRockets(rockets);

        res.json({
            message: "Rocket updated successfully.",
            rocket: updatedRocket
        });

    } catch (error) {
        next(error);
    }
});

// ====================================
// DELETE ROCKET
// DELETE /api/rockets/:id
// ====================================

app.delete("/api/rockets/:id", async (req, res, next) => {
    try {
        const rockets = await readRockets();

        const index = rockets.findIndex(
            item => item.id === Number(req.params.id)
        );

        if (index === -1) {
            return res.status(404).json({
                error: "Rocket not found."
            });
        }

        const deletedRocket = rockets.splice(index, 1)[0];

        await saveRockets(rockets);

        res.json({
            message: "Rocket deleted successfully.",
            rocket: deletedRocket
        });

    } catch (error) {
        next(error);
    }
});

// Centralized error handler
app.use((err, req, res, next) => {
    console.error(err);

    res.status(500).json({
        error: "Internal server error."
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
