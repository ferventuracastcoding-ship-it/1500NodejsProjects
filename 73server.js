"use strict";

const express = require("express");
const fs = require("fs/promises");
const path = require("path");

const app = express();
const PORT = 3000;

const ROOT = path.join(__dirname, "workspace");

app.use(express.json());
app.use(express.static("public"));

// Securely resolve paths inside workspace
function safePath(relativePath = "") {
    const target = path.resolve(ROOT, relativePath);

    if (
        target !== ROOT &&
        !target.startsWith(ROOT + path.sep)
    ) {
        throw new Error("Access denied");
    }

    return target;
}

// Initialize workspace
async function initialize() {
    await fs.mkdir(ROOT, { recursive: true });
}

// 1. READ FILE
app.post("/api/read", async (req, res) => {
    try {
        const target = safePath(req.body.file);

        const stats = await fs.lstat(target);

        if (!stats.isFile() || stats.size > 1024 * 1024) {
            throw new Error("Invalid file or file exceeds 1 MB");
        }

        const data = await fs.readFile(target, "utf8");

        res.json({
            success: true,
            content: data,
            operation: "readFile"
        });

    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// 2. WRITE FILE
app.post("/api/write", async (req, res) => {
    try {
        const target = safePath(req.body.file);
        const content = req.body.content;

        if (typeof content !== "string") {
            throw new Error("Content must be text");
        }

        const stats = await fs.lstat(path.dirname(target));

        if (!stats.isDirectory()) {
            throw new Error("Parent must be a directory");
        }

        await fs.writeFile(target, content, {
            flag: "w",
            encoding: "utf8"
        });

        res.json({
            success: true,
            operation: "writeFile"
        });

    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// 3. APPEND FILE
app.post("/api/append", async (req, res) => {
    try {
        const target = safePath(req.body.file);

        if (typeof req.body.content !== "string") {
            throw new Error("Content must be text");
        }

        const stats = await fs.lstat(target);

        if (!stats.isFile()) {
            throw new Error("Not a regular file");
        }

        await fs.appendFile(
            target,
            req.body.content,
            "utf8"
        );

        res.json({
            success: true,
            operation: "appendFile"
        });

    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// 4. DELETE FILE
app.post("/api/delete", async (req, res) => {
    try {
        const target = safePath(req.body.file);

        const stats = await fs.lstat(target);

        if (!stats.isFile()) {
            throw new Error("Only regular files can be deleted");
        }

        await fs.unlink(target);

        res.json({
            success: true,
            operation: "unlink"
        });

    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// 5. CREATE DIRECTORY
app.post("/api/mkdir", async (req, res) => {
    try {
        const target = safePath(req.body.directory);

        await fs.mkdir(target);

        res.json({
            success: true,
            operation: "mkdir"
        });

    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// 6. READ DIRECTORY
app.get("/api/readdir", async (req, res) => {
    try {
        const target = safePath(req.query.directory || "");

        const entries = await fs.readdir(
            target,
            { withFileTypes: true }
        );

        const files = entries.map(entry => ({
            name: entry.name,
            type: entry.isDirectory() ? "folder" : "file"
        }));

        res.json({
            success: true,
            files,
            operation: "readdir"
        });

    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// START SERVER
initialize().then(() => {
    app.listen(PORT, () => {
        console.log("Node.js FS Explorer running");
        console.log(`http://localhost:${PORT}`);
    });
});
