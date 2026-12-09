"use strict";

// Asynchronous delay
function delay(ms) {
    return new Promise(resolve => {
        setTimeout(resolve, ms);
    });
}

// 1. Generate greeting
async function generateGreeting(name = "Guest") {

    await delay(1000);

    return {
        greeting: `Hello, ${name}!`,
        status: "success",
        generatedAt: new Date().toISOString()
    };
}

// 2. Random greeting
async function randomGreeting(name = "Guest") {

    await delay(500);

    const greetings = [
        "Good morning",
        "Good afternoon",
        "Good evening",
        "Welcome",
        "Hello there",
        "Great to see you"
    ];

    const random = Math.floor(
        Math.random() * greetings.length
    );

    return `${greetings[random]}, ${name}!`;
}

// 3. Multiple greetings
async function multipleGreetings(name) {

    await delay(1000);

    return [
        `Hello, ${name}!`,
        `Welcome, ${name}!`,
        `Good day, ${name}!`,
        `Nice to meet you, ${name}!`,
        `Have a wonderful day, ${name}!`
    ];
}

// 4. Time-based greeting
async function timeGreeting(name) {

    await delay(500);

    const hour = new Date().getHours();

    let greeting;

    if (hour < 12) {
        greeting = "Good morning";
    } else if (hour < 18) {
        greeting = "Good afternoon";
    } else {
        greeting = "Good evening";
    }

    return `${greeting}, ${name}!`;
}

// 5. Spanish greeting
async function spanishGreeting(name) {

    await delay(500);

    return `¡Hola, ${name}!`;
}

// 6. French greeting
async function frenchGreeting(name) {

    await delay(500);

    return `Bonjour, ${name}!`;
}

module.exports = {
    generateGreeting,
    randomGreeting,
    multipleGreetings,
    timeGreeting,
    spanishGreeting,
    frenchGreeting
};
