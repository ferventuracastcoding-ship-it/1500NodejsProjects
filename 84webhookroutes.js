const express = require("express");

const stripe = require("../config/stripe");

const {
    payments
} = require("../controllers/paymentController");

const router = express.Router();

router.post(
    "/",
    express.raw({ type: "application/json" }),
    (req, res) => {

        const signature = req.headers["stripe-signature"];

        let event;

        try {

            event = stripe.webhooks.constructEvent(
                req.body,
                signature,
                process.env.STRIPE_WEBHOOK_SECRET
            );

        } catch (error) {

            console.error(
                "Webhook signature verification failed:",
                error.message
            );

            return res.status(400).send(
                `Webhook Error: ${error.message}`
            );

        }

        switch (event.type) {

            case "checkout.session.completed": {

                const session = event.data.object;

                const record = payments.get(session.id);

                if (record) {

                    record.status = session.payment_status;

                    record.paymentIntent =
                        session.payment_intent;

                }

                console.log("Checkout completed:", session.id);

                break;
            }

            case "checkout.session.async_payment_succeeded": {

                const session = event.data.object;

                const record = payments.get(session.id);

                if (record) {
                    record.status = "paid";
                    record.paymentIntent = session.payment_intent;
                }

                break;
            }

            case "checkout.session.async_payment_failed": {

                const session = event.data.object;

                const record = payments.get(session.id);

                if (record) {
                    record.status = "failed";
                }

                break;
            }

            case "charge.refunded": {

                const charge = event.data.object;

                console.log(
                    "Refund event received:",
                    charge.id
                );

                break;
            }

            default:

                console.log(
                    "Unhandled event:",
                    event.type
                );

        }

        res.json({
            received: true
        });

    }
);

module.exports = router;
