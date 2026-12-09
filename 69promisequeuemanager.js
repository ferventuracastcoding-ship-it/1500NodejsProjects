"use strict";

class PromiseQueue {

    constructor(concurrency = 2) {
        this.concurrency = concurrency;
        this.queue = [];
        this.running = 0;
        this.completed = 0;
        this.failed = 0;
        this.taskId = 1;
    }

    // 1. Add task to queue
    add(task, name = "Unnamed Task") {

        return new Promise((resolve, reject) => {

            const job = {
                id: this.taskId++,
                name,
                task,
                status: "waiting",
                createdAt: new Date(),
                resolve,
                reject
            };

            this.queue.push(job);

            console.log(`Task ${job.id} added`);

            this.process();

        });
    }

    // 2. Process queue
    async process() {

        while (
            this.running < this.concurrency &&
            this.queue.length > 0
        ) {

            const job = this.queue.shift();

            this.running++;

            job.status = "running";

            job.startedAt = new Date();

            this.execute(job);
        }
    }

    // 3. Execute task
    async execute(job) {

        try {

            console.log(`Executing: ${job.name}`);

            const result = await job.task();

            job.status = "completed";

            job.result = result;

            this.completed++;

            job.resolve(result);

            console.log(`Completed: ${job.name}`);

        } catch (error) {

            job.status = "failed";

            job.error = error.message;

            this.failed++;

            job.reject(error);

            console.log(`Failed: ${job.name}`);

        } finally {

            job.finishedAt = new Date();

            this.running--;

            this.process();
        }
    }

    // 4. Get queue statistics
    getStats() {

        return {
            waiting: this.queue.length,
            running: this.running,
            completed: this.completed,
            failed: this.failed,
            concurrency: this.concurrency
        };
    }

    // 5. Get waiting tasks
    getWaitingTasks() {

        return this.queue.map(job => ({
            id: job.id,
            name: job.name,
            status: job.status
        }));
    }
}

module.exports = PromiseQueue;
