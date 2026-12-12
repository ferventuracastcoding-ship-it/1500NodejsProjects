const stripe = require("../config/stripe");

// Demo payment storage.
// Replace with MongoDB or PostgreSQL in production.
const payments = new Map();

// Available products.
// Prices are controlled by the server.
const products = {
    basic: {
        name: "Basic Subscription",
        price: 999
    },

    professional: {
        name: "Professional Subscription",
        price: 2999
    },

    enterprise: {
        name: "Enterprise Subscription",
        price: 9999
    }
};

// CREATE CHECKOUT SESSION
exports.createCheckout = async (req, res) => {

    try {

        const { productId, email } = req.body;

        const product = products[productId];

        if (!product || !email) {

            return res.status(400).json({
                error: "Valid product and email are required"
            });

        }

        const session = await stripe.checkout.sessions.create({

            mode: "payment",

            customer_email: email,

            line_items: [
                {
                    price_data: {
                        currency: "usd",

                        product_data: {
                            name: product.name
                        },

                        unit_amount: product.price
                    },

                    quantity: 1
                }
            ],

            success_url:
                `${process.env.CLIENT_URL}/success?session_id={CHECKOUT_SESSION_ID}`,

            cancel_url:
                `${process.env.CLIENT_URL}/cancel`

        });

        payments.set(session.id, {

            sessionId: session.id,

            email,

            product: product.name,

            amount: product.price,

            status: "pending",

            paymentIntent: null,

            createdAt: new Date()

        });

        res.status(201).json({

            message: "Checkout session created",

            sessionId: session.id,

            checkoutUrl: session.url

        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            error: "Unable to create checkout session"
        });

    }

};


// GET PAYMENT BY SESSION ID
exports.getPayment = async (req, res) => {

    try {

        const { sessionId } = req.params;

        const session = await stripe.checkout.sessions.retrieve(
            sessionId
        );

        const record = payments.get(sessionId);

        res.json({

            sessionId: session.id,

            customerEmail: session.customer_details?.email,

            paymentStatus: session.payment_status,

            amountTotal: session.amount_total,

            currency: session.currency,

            record: record || null

        });

    } catch (error) {

        res.status(404).json({
            error: "Payment session not found"
        });

    }

};


// PAYMENT HISTORY
exports.getPayments = (req, res) => {

    const history = Array.from(payments.values());

    res.json({

        total: history.length,

        payments: history

    });

};


// REFUND PAYMENT
exports.refundPayment = async (req, res) => {

    try {

        const { paymentIntentId } = req.body;

        if (!paymentIntentId) {

            return res.status(400).json({
                error: "Payment Intent ID is required"
            });

        }

        const refund = await stripe.refunds.create({

            payment_intent: paymentIntentId

        });

        res.json({

            message: "Refund request processed",

            refundId: refund.id,

            status: refund.status,

            amount: refund.amount

        });

    } catch (error) {

        console.error(error);

        res.status(400).json({
            error: "Unable to process refund"
        });

    }

};


// AVAILABLE PRODUCTS
exports.getProducts = (req, res) => {

    res.json(products);

};


// Export storage for webhook updates.
exports.payments = payments;
