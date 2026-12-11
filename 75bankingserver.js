
require("dotenv").config();

const express = require("express");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const crypto = require("crypto");

const app = express();

app.use(express.json({ limit: "20kb" }));
app.use(helmet());

app.use(rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    message: {
        error: "Too many requests. Try again later."
    }
}));

// ==========================================
// 1. SERVER CONFIGURATION
// ==========================================

const PORT = process.env.PORT || 3000;
const API_KEY = process.env.API_KEY;

if (!API_KEY || API_KEY.length < 24) {
    throw new Error("Set a strong API_KEY in your .env file");
}

// ==========================================
// 2. API SECURITY
// ==========================================

function authenticate(req, res, next) {

    const providedKey = req.headers["x-api-key"];

    if (
        typeof providedKey !== "string" ||
        providedKey.length !== API_KEY.length ||
        !crypto.timingSafeEqual(
            Buffer.from(providedKey),
            Buffer.from(API_KEY)
        )
    ) {
        return res.status(401).json({
            error: "Unauthorized access"
        });
    }

    next();
}

app.use("/api", authenticate);

// ==========================================
// 3. BANK ACCOUNT DATABASE
// ==========================================

const bankAccounts = [
    {
        id: 1,
        name: "Business Checking",
        accountNumber: "****4821",
        balance: 125000,
        currency: "USD"
    },
    {
        id: 2,
        name: "Business Savings",
        accountNumber: "****9032",
        balance: 85000,
        currency: "USD"
    }
];

// ==========================================
// 4. BANK TRANSACTIONS
// ==========================================

let transactions = [
    {
        id: 101,
        accountId: 1,
        description: "Customer Payment",
        type: "deposit",
        amount: 15000,
        status: "cleared",
        date: "2026-12-01"
    },
    {
        id: 102,
        accountId: 1,
        description: "Office Equipment",
        type: "withdrawal",
        amount: 3500,
        status: "cleared",
        date: "2026-12-02"
    },
    {
        id: 103,
        accountId: 1,
        description: "Software Subscription",
        type: "withdrawal",
        amount: 250,
        status: "pending",
        date: "2026-12-03"
    }
];

// ==========================================
// 5. CUSTOMER INVOICES
// ==========================================

let invoices = [
    {
        id: 1001,
        customer: "ABC Technologies",
        description: "Website Development",
        amount: 12500,
        tax: 1000,
        total: 13500,
        status: "paid",
        date: "2026-12-01"
    },
    {
        id: 1002,
        customer: "Global Industries",
        description: "Software Development",
        amount: 8000,
        tax: 640,
        total: 8640,
        status: "unpaid",
        date: "2026-12-05"
    },
    {
        id: 1003,
        customer: "Digital Solutions",
        description: "Database Services",
        amount: 4500,
        tax: 360,
        total: 4860,
        status: "overdue",
        date: "2026-11-01"
    }
];

// ==========================================
// 6. PAYMENT CHECKS
// ==========================================

let checks = [
    {
        id: 501,
        checkNumber: "10001",
        payee: "Office Supplies Inc.",
        amount: 1200,
        status: "cleared"
    },
    {
        id: 502,
        checkNumber: "10002",
        payee: "Technology Services",
        amount: 2500,
        status: "pending"
    }
];

// ==========================================
// 7. SERVER HOME
// ==========================================

app.get("/", (req, res) => {

    res.json({
        server: "QuickBooks Banking API",
        status: "Online",
        version: "1.0",
        modules: [
            "Banking",
            "Transactions",
            "Invoices",
            "Checks",
            "Reconciliation",
            "Financial Reports"
        ]
    });

});

// ==========================================
// 8. BANK ACCOUNT ENDPOINTS
// ==========================================

app.get("/api/banking/accounts", (req, res) => {

    res.json({
        accounts: bankAccounts
    });

});

app.get("/api/banking/balance", (req, res) => {

    const total = bankAccounts.reduce(
        (sum, account) => sum + account.balance,
        0
    );

    res.json({
        totalBalance: total,
        currency: "USD"
    });

});

// ==========================================
// 9. BANK TRANSACTION ENDPOINTS
// ==========================================

app.get("/api/banking/transactions", (req, res) => {

    res.json({
        count: transactions.length,
        transactions
    });

});

app.post("/api/banking/transactions", (req, res) => {

    const { accountId, description, type, amount } = req.body;

    if (
        !Number.isSafeInteger(accountId) ||
        !bankAccounts.some(a => a.id === accountId) ||
        typeof description !== "string" ||
        !description.trim() ||
        !["deposit", "withdrawal"].includes(type) ||
        !Number.isSafeInteger(amount) ||
        amount <= 0
    ) {
        return res.status(400).json({
            error: "Invalid transaction data"
        });
    }

    const transaction = {
        id: crypto.randomUUID(),
        accountId,
        description: description.trim(),
        type,
        amount,
        status: "pending",
        date: new Date().toISOString().slice(0, 10)
    };

    transactions.push(transaction);

    res.status(201).json({
        message: "Transaction created",
        transaction
    });

});

// ==========================================
// 10. INVOICE MANAGEMENT
// ==========================================

app.get("/api/invoices", (req, res) => {

    res.json({
        count: invoices.length,
        invoices
    });

});

app.post("/api/invoices", (req, res) => {

    const { customer, description, amount, tax } = req.body;

    if (
        typeof customer !== "string" ||
        !customer.trim() ||
        typeof description !== "string" ||
        !description.trim() ||
        !Number.isSafeInteger(amount) ||
        amount <= 0 ||
        !Number.isSafeInteger(tax) ||
        tax < 0
    ) {
        return res.status(400).json({
            error: "Invalid invoice information"
        });
    }

    const invoice = {
        id: crypto.randomUUID(),
        customer: customer.trim(),
        description: description.trim(),
        amount,
        tax,
        total: amount + tax,
        status: "unpaid",
        date: new Date().toISOString().slice(0, 10)
    };

    invoices.push(invoice);

    res.status(201).json({
        message: "Invoice successfully created",
        invoice
    });

});

// ==========================================
// 11. MARK INVOICE AS PAID
// ==========================================

app.patch("/api/invoices/:id/pay", (req, res) => {

    const invoice = invoices.find(
        item => String(item.id) === req.params.id
    );

    if (!invoice) {
        return res.status(404).json({
            error: "Invoice not found"
        });
    }

    if (invoice.status === "paid") {
        return res.status(409).json({
            error: "Invoice has already been paid"
        });
    }

    invoice.status = "paid";

    res.json({
        message: "Invoice marked as paid",
        invoice
    });

});

// ==========================================
// 12. PAYMENT CHECK MANAGEMENT
// ==========================================

app.get("/api/checks", (req, res) => {

    res.json({
        count: checks.length,
        checks
    });

});

app.post("/api/checks", (req, res) => {

    const { checkNumber, payee, amount } = req.body;

    if (
        typeof checkNumber !== "string" ||
        !/^[0-9]{1,20}$/.test(checkNumber) ||
        typeof payee !== "string" ||
        !payee.trim() ||
        !Number.isSafeInteger(amount) ||
        amount <= 0 ||
        checks.some(c => c.checkNumber === checkNumber)
    ) {
        return res.status(400).json({
            error: "Invalid or duplicate check"
        });
    }

    const check = {
        id: crypto.randomUUID(),
        checkNumber,
        payee: payee.trim(),
        amount,
        status: "pending"
    };

    checks.push(check);

    res.status(201).json({
        message: "Check registered",
        check
    });

});

// ==========================================
// 13. CHECK FINANCIAL REPORT
// ==========================================

app.get("/api/reports/financial", (req, res) => {

    const paidInvoices = invoices
        .filter(i => i.status === "paid")
        .reduce((sum, i) => sum + i.total, 0);

    const unpaidInvoices = invoices
        .filter(i => i.status !== "paid")
        .reduce((sum, i) => sum + i.total, 0);

    const totalBalance = bankAccounts.reduce(
        (sum, a) => sum + a.balance,
        0
    );

    const deposits = transactions
        .filter(t => t.type === "deposit")
        .reduce((sum, t) => sum + t.amount, 0);

    const withdrawals = transactions
        .filter(t => t.type === "withdrawal")
        .reduce((sum, t) => sum + t.amount, 0);

    res.json({
        bankBalance: totalBalance,
        paidInvoices,
        outstandingInvoices: unpaidInvoices,
        recordedDeposits: deposits,
        recordedWithdrawals: withdrawals,
        currency: "USD"
    });

});

// ==========================================
// 14. BANK RECONCILIATION
// ==========================================

app.get("/api/banking/reconciliation", (req, res) => {

    const cleared = transactions
        .filter(t => t.status === "cleared");

    const deposits = cleared
        .filter(t => t.type === "deposit")
        .reduce((sum, t) => sum + t.amount, 0);

    const withdrawals = cleared
        .filter(t => t.type === "withdrawal")
        .reduce((sum, t) => sum + t.amount, 0);

    res.json({
        clearedTransactions: cleared.length,
        clearedDeposits: deposits,
        clearedWithdrawals: withdrawals,
        netMovement: deposits - withdrawals,
        pendingTransactions: transactions.filter(
            t => t.status === "pending"
        ).length
    });

});

// ==========================================
// 15. ERROR HANDLING
// ==========================================

app.use((req, res) => {

    res.status(404).json({
        error: "API endpoint not found"
    });

});

app.use((err, req, res, next) => {

    console.error("Server error:", err.message);

    res.status(500).json({
        error: "Internal server error"
    });

});

// ==========================================
// 16. START SERVER
// ==========================================

app.listen(PORT, () => {

    console.log("--------------------------------");
    console.log(" QUICKBOOKS BANKING SERVER");
    console.log("--------------------------------");
    console.log(`Server running on port ${PORT}`);
    console.log("Banking module: ONLINE");
    console.log("Invoices module: ONLINE");
    console.log("Checks module: ONLINE");
    console.log("Security module: ONLINE");
    console.log("--------------------------------");

});
