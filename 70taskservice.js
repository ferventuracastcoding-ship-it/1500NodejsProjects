"use strict";

// Simulate asynchronous work
function delay(ms) {
    return new Promise(resolve => {
        setTimeout(resolve, ms);
    });
}

// Task 1
async function downloadFile() {
    await delay(2000);
    return "File downloaded successfully";
}

// Task 2
async function processData() {

    await delay(1500);

    return "Data processed successfully";
}

// Task 3
async function sendEmail() {

    await delay(1000);

    return "Email sent successfully";
}

// Task 4
async function generateReport() {

    await delay(2500);

    return "Report generated successfully";
}

// Task 5
async function databaseQuery() {

    await delay(1200);

    return "Database query completed";
}

// Task 6
async function failedTask() {

    await delay(800);

    throw new Error("Simulated task failure");
}

module.exports = {
    downloadFile,
    processData,
    sendEmail,
    generateReport,
    databaseQuery,
    failedTask
};
