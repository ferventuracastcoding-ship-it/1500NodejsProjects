const express = require("express");

const router = express.Router();

const paymentController =
    require("../controllers/paymentController");

// Product catalog
router.get(
    "/products",
    paymentController.getProducts
);

// Create Checkout Session
router.post(
    "/create-checkout",
    paymentController.createCheckout
);

// Retrieve payment
router.get(
    "/:sessionId",
    paymentController.getPayment
);

// Payment history
router.get(
    "/",
    paymentController.getPayments
);

// Refund
router.post(
    "/refund",
    paymentController.refundPayment
);

module.exports = router;
