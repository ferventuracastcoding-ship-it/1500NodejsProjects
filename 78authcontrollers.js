const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// CREATE JWT TOKEN
function generateToken(user) {

    return jwt.sign(
        {
            id: user._id.toString(),
            role: user.role
        },
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.JWT_EXPIRES_IN || "1h",
            issuer: "ecommerce-api",
            audience: "ecommerce-customers"
        }
    );

}

// ======================================
// REGISTER CUSTOMER
// POST /api/auth/register
// ======================================

exports.register = async (req, res, next) => {

    try {

        const { name, email, password } = req.body;

        // Validate required fields
        if (
            typeof name !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string" ||
            !name.trim() ||
            !email.trim() ||
            !password
        ) {

            return res.status(400).json({
                message: "Name, email, and password are required."
            });

        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(email.trim())) {

            return res.status(400).json({
                message: "Please enter a valid email."
            });

        }

        // Validate password length
        if (password.length < 12 || password.length > 72) {

            return res.status(400).json({
                message: "Password must contain 12–72 characters."
            });

        }

        // Check existing customer
        const existingUser = await User.findOne({
            email: email.trim().toLowerCase()
        });

        if (existingUser) {

            return res.status(409).json({
                message: "Unable to register with these details."
            });

        }

        // Hash password
        const hashedPassword = await bcrypt.hash(
            password,
            12
        );

        // Create customer
        // Role is assigned by the server, never by the request.
        const user = await User.create({

            name: name.trim(),

            email: email.trim().toLowerCase(),

            password: hashedPassword,

            role: "customer"

        });

        // Generate authentication token
        const token = generateToken(user);

        res.status(201).json({

            message: "Account created successfully.",

            token,

            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }

        });

    } catch (error) {

        // Handle duplicate email race condition
        if (error.code === 11000) {

            return res.status(409).json({
                message: "Unable to register with these details."
            });

        }

        next(error);

    }

};

// ======================================
// CUSTOMER LOGIN
// POST /api/auth/login
// ======================================

exports.login = async (req, res, next) => {

    try {

        const { email, password } = req.body;

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password
        ) {

            return res.status(400).json({
                message: "Email and password are required."
            });

        }

        // Find customer and retrieve password hash
        const user = await User.findOne({
            email: email.trim().toLowerCase()
        }).select("+password");

        if (!user) {

            return res.status(401).json({
                message: "Invalid email or password."
            });

        }

        // Compare submitted password with stored hash
        const passwordMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!passwordMatch) {

            return res.status(401).json({
                message: "Invalid email or password."
            });

        }

        // Generate JWT
        const token = generateToken(user);

        res.status(200).json({

            message: "Login successful.",

            token,

            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }

        });

    } catch (error) {

        next(error);

    }

};

// ======================================
// CUSTOMER PROFILE
// GET /api/auth/profile
// ======================================

exports.profile = async (req, res, next) => {

    try {

        const user = await User.findById(req.user.id);

        if (!user) {

            return res.status(404).json({
                message: "Account not found."
            });

        }

        res.json({

            message: "Customer profile loaded.",

            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                createdAt: user.createdAt
            }

        });

    } catch (error) {

        next(error);

    }

};
