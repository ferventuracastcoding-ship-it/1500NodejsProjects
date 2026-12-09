"use strict";

const express = require("express");

const router = express.Router();

const PromiseQueue = require("../queue/PromiseQueue");

const tasks = require("../services/taskService");

const queue = new PromiseQueue(2);

// 1. Add all sample tasks
router.post("/start", (req, res) => {

    const taskList = [
        ["Download File", tasks.downloadFile],
        ["Process Data", tasks.processData],
        ["Send Email", tasks.sendEmail],
        ["Generate Report", tasks.generateReport],
        ["Database Query", tasks.databaseQuery]
    ];

    taskList.forEach(([name, task]) => {

        queue.add(task, name).catch(() => {});
    });

    res.json({
        message: "Tasks added to queue",
        stats: queue.getStats()
    });
});

// 2. Add custom simulated task
router.post("/add", (req, res) => {

    const name = req.body.name || "Custom Task";

    const duration = Number(req.body.duration ?? 1000);

    if (
        !Number.isFinite(duration) ||
        duration < 0 ||
        duration > 60000
    ) {
        return res.status(400).json({
            error: "Duration must be between 0 and 60000 ms"
        });
    }

    const task = async () => {

        await new Promise(resolve => {
            setTimeout(resolve, duration);
        });

        return `${name} completed`;
    };

    const promise = queue.add(task, name);

    promise.catch(() => {});

    res.status(202).json({
        message: "Task accepted",
        task: name
    });
});

// 3. Queue statistics
router.get("/stats", (req, res) => {

    res.json(queue.getStats());
});

// 4. Waiting tasks
router.get("/waiting", (req, res) => {

    res.json({
        tasks: queue.getWaitingTasks()
    });
});

// 5. Simulate a failing task
router.post("/failure", (req, res) => {

    queue.add(tasks.failedTask, "Failed Task")
        .catch(() => {});

    res.json({
        message: "Failure simulation added"
    });
});

module.exports = router;
