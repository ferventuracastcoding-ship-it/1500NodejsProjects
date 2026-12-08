
"use strict";

// ================================================
// ASYNC NODE.JS MISSION CONTROL CENTER
// 20 ROCKETS / ASYNC FUNCTIONS / PROMISES
// ================================================

const EventEmitter = require("events");
const fs = require("fs/promises");
const crypto = require("crypto");

const events = new EventEmitter();

// ================================================
// 1. MISSION DATABASE
// ================================================

const database = [];

async function saveMission(mission) {
    await new Promise(resolve => setTimeout(resolve, 200));

    database.push(mission);

    return mission;
}

// ================================================
// 2. ASYNC DATABASE BACKUP
// ================================================

async function backupDatabase() {
    const data = JSON.stringify(database, null, 2);

    await fs.writeFile("mission-backup.json", data);

    return "Database backup completed";
}

// ================================================
// 3. ASYNC ROCKET ENGINE
// ================================================

async function startEngine(rocket) {
    await delay(500);

    events.emit("engineStarted", rocket);

    return `${rocket} engine started`;
}

// ================================================
// 4. ASYNC COUNTDOWN
// ================================================

async function countdown(rocket) {
    for (let number = 3; number >= 1; number--) {
        console.log(`${rocket}: ${number}`);
        await delay(300);
    }

    return `${rocket} countdown complete`;
}

// ================================================
// 5. ASYNC LAUNCH
// ================================================

async function launchRocket(rocket) {
    await delay(700);

    events.emit("rocketLaunched", rocket);

    return `${rocket} launched successfully`;
}

// ================================================
// 6. ASYNC ORBIT SIMULATOR
// ================================================

async function enterOrbit(rocket) {
    await delay(600);

    return {
        rocket,
        orbit: "Earth Orbit",
        status: "Orbit achieved"
    };
}

// ================================================
// 7. ASYNC NAVIGATION
// ================================================

async function navigateRocket(rocket, destination) {
    await delay(500);

    return {
        rocket,
        destination,
        status: "Navigation complete"
    };
}

// ================================================
// 8. ASYNC FUEL CHECK
// ================================================

async function checkFuel(rocket) {
    await delay(300);

    return {
        rocket,
        fuel: Math.floor(Math.random() * 40) + 60,
        status: "Fuel checked"
    };
}

// ================================================
// 9. ASYNC COMMUNICATION
// ================================================

async function communicate(rocket) {
    await delay(400);

    events.emit("communication", rocket);

    return `${rocket}: Communication established`;
}

// ================================================
// 10. ASYNC TEMPERATURE SENSOR
// ================================================

async function temperatureSensor(rocket) {
    await delay(300);

    return {
        rocket,
        temperature: Math.floor(Math.random() * 100) - 30
    };
}

// ================================================
// 11. ASYNC PROGRESS TRACKER
// ================================================

async function trackProgress(rocket) {
    const progress = [20, 40, 60, 80, 100];

    for (const percentage of progress) {
        await delay(250);

        events.emit("progress", {
            rocket,
            percentage
        });
    }

    return `${rocket} mission progress: 100%`;
}

// ================================================
// 12. ASYNC MISSION LOG
// ================================================

async function missionLog(rocket, message) {
    const entry = {
        id: crypto.randomUUID(),
        rocket,
        message,
        timestamp: new Date().toISOString()
    };

    await fs.appendFile(
        "mission-log.txt",
        JSON.stringify(entry) + "\n"
    );

    return entry;
}

// ================================================
// 13. ASYNC RETRY SYSTEM
// ================================================

async function retryOperation(operation, attempts = 3) {
    let lastError;

    for (let attempt = 1; attempt <= attempts; attempt++) {
        try {
            return await operation();
        } catch (error) {
            lastError = error;

            console.log(`Retry attempt ${attempt}`);

            await delay(300);
        }
    }

    throw lastError;
}

// ================================================
// 14. ASYNC SATELLITE SCANNER
// ================================================

async function scanSatellite(rocket) {
    await delay(500);

    return {
        rocket,
        satellitesDetected: Math.floor(Math.random() * 10),
        status: "Scan completed"
    };
}

// ================================================
// 15. ASYNC WEATHER SIMULATOR
// ================================================

async function spaceWeather(rocket) {
    await delay(400);

    return {
        rocket,
        solarActivity: "Moderate",
        windSpeed: Math.floor(Math.random() * 500)
    };
}

// ================================================
// 16. ASYNC COLLISION DETECTOR
// ================================================

async function collisionDetector(rocket) {
    await delay(350);

    return {
        rocket,
        collisionDetected: false,
        status: "Route clear"
    };
}

// ================================================
// 17. ASYNC TELEMETRY
// ================================================

async function telemetry(rocket) {
    await delay(300);

    return {
        rocket,
        speed: Math.floor(Math.random() * 20000) + 10000,
        altitude: Math.floor(Math.random() * 500) + 200
    };
}

// ================================================
// 18. ASYNC MISSION COMPLETION
// ================================================

async function completeMission(rocket) {
    await delay(500);

    events.emit("missionCompleted", rocket);

    return `${rocket} mission completed`;
}

// ================================================
// 19. ASYNC MISSION WORKFLOW
// ================================================

async function executeMission(rocket, destination) {
    const mission = {
        id: crypto.randomUUID(),
        rocket,
        destination,
        status: "Running",
        started: new Date().toISOString()
    };

    try {
        console.log(`\nStarting ${rocket}`);

        await startEngine(rocket);
        await countdown(rocket);
        await launchRocket(rocket);

        const [
            orbit,
            fuel,
            weather,
            temperature,
            satellites,
            telemetryData,
            route
        ] = await Promise.all([
            enterOrbit(rocket),
            checkFuel(rocket),
            spaceWeather(rocket),
            temperatureSensor(rocket),
            scanSatellite(rocket),
            telemetry(rocket),
            collisionDetector(rocket)
        ]);

        await navigateRocket(rocket, destination);
        await communicate(rocket);
        await trackProgress(rocket);

        mission.status = "Completed";
        mission.orbit = orbit;
        mission.fuel = fuel;
        mission.weather = weather;
        mission.temperature = temperature;
        mission.satellites = satellites;
        mission.telemetry = telemetryData;
        mission.route = route;
        mission.completed = new Date().toISOString();

        await saveMission(mission);
        await missionLog(rocket, "Mission completed");

        await completeMission(rocket);

        return mission;

    } catch (error) {
        mission.status = "Failed";
        mission.error = error.message;

        await saveMission(mission);

        throw error;
    }
}

// ================================================
// 20. ASYNC MISSION COMMAND CENTER
// ================================================

function delay(milliseconds) {
    return new Promise(resolve =>
        setTimeout(resolve, milliseconds)
    );
}

async function missionControl() {
    const destinations = [
        "Moon",
        "Mars",
        "Jupiter",
        "Saturn",
        "Titan"
    ];

    const rockets = Array.from(
        { length: 20 },
        (_, index) => ({
            name: `Rocket-${String(index + 1).padStart(4, "0")}`,
            destination: destinations[index % destinations.length]
        })
    );

    console.log("\n==================================");
    console.log(" ASYNC MISSION CONTROL CENTER");
    console.log("==================================");

    // Event listeners
    events.on("engineStarted", rocket => {
        console.log(`[ENGINE] ${rocket}`);
    });

    events.on("rocketLaunched", rocket => {
        console.log(`[LAUNCH] ${rocket}`);
    });

    events.on("communication", rocket => {
        console.log(`[COMMS] ${rocket}`);
    });

    events.on("progress", data => {
        console.log(
            `[PROGRESS] ${data.rocket}: ${data.percentage}%`
        );
    });

    events.on("missionCompleted", rocket => {
        console.log(`[SUCCESS] ${rocket}`);
    });

    // Execute all missions simultaneously
    const missionPromises = rockets.map(rocket =>
        executeMission(rocket.name, rocket.destination)
    );

    console.log("\n20 missions submitted asynchronously.");

    // Fastest mission result
    const fastest = await Promise.race(missionPromises);

    console.log("\nFastest completed mission:", fastest.rocket);

    // Wait for all mission results
    const results = await Promise.allSettled(missionPromises);

    const successful = results.filter(
        result => result.status === "fulfilled"
    );

    const failed = results.filter(
        result => result.status === "rejected"
    );

    console.log("\n==================================");
    console.log(" MISSION REPORT");
    console.log("==================================");

    console.log("Total rockets:", rockets.length);
    console.log("Successful:", successful.length);
    console.log("Failed:", failed.length);
    console.log("Database records:", database.length);

    // Create asynchronous database backup
    console.log(await backupDatabase());

    console.log("\nAll missions processed.");
}

// Run application
missionControl().catch(console.error);
