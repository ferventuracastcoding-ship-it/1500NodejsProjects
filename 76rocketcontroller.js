// IMPORT DATABASE

const rockets = require("../data/rockets");

// =================================
// CREATE ROCKET
// =================================

exports.createRocket = (req, res) => {

    const { name, destination, fuel, status } = req.body;

    if (!name || !destination) {

        return res.status(400).json({
            message: "Name and destination are required"
        });

    }

    const newRocket = {

        id: Date.now(),

        name,

        destination,

        fuel: fuel ?? 100,

        status: status ?? "Ready"

    };

    rockets.push(newRocket);

    res.status(201).json({

        message: "Rocket created successfully",

        rocket: newRocket

    });

};


// =================================
// READ ALL ROCKETS
// =================================

exports.getRockets = (req, res) => {

    res.status(200).json({

        count: rockets.length,

        rockets

    });

};


// =================================
// READ ONE ROCKET
// =================================

exports.getRocketById = (req, res) => {

    const id = Number(req.params.id);

    const rocket = rockets.find(
        rocket => rocket.id === id
    );

    if (!rocket) {

        return res.status(404).json({

            message: "Rocket not found"

        });

    }

    res.status(200).json(rocket);

};


// =================================
// UPDATE ROCKET
// =================================

exports.updateRocket = (req, res) => {

    const id = Number(req.params.id);

    const rocket = rockets.find(
        rocket => rocket.id === id
    );

    if (!rocket) {

        return res.status(404).json({

            message: "Rocket not found"

        });

    }

    const allowedFields = [
        "name",
        "destination",
        "fuel",
        "status"
    ];

    for (const field of allowedFields) {

        if (req.body[field] !== undefined) {

            rocket[field] = req.body[field];

        }

    }

    res.status(200).json({

        message: "Rocket updated successfully",

        rocket

    });

};


// =================================
// DELETE ROCKET
// =================================

exports.deleteRocket = (req, res) => {

    const id = Number(req.params.id);

    const index = rockets.findIndex(
        rocket => rocket.id === id
    );

    if (index === -1) {

        return res.status(404).json({

            message: "Rocket not found"

        });

    }

    const deletedRocket = rockets.splice(index, 1);

    res.status(200).json({

        message: "Rocket deleted successfully",

        rocket: deletedRocket[0]

    });

};
